// ─── Prayer times & timezone helpers (cached per location/date) ───
const { PRAYERS, PRAYER_ORDER } = require('./options');

const locationCache = new Map(); // cacheKey -> { dateKey, timezone, timings, sunrise, hijri, fetchedAt }
const inFlight = new Map();      // cacheKey -> Promise

function makeLocationKey({ city, country, method, school = '0' }) {
    return `${String(city).trim().toLowerCase()}|${String(country).trim().toUpperCase()}|${String(method).trim()}|${String(school ?? '0')}`;
}

function getZoneParts(date, timeZone) {
    const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour12: false,
        weekday: 'short',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
    const parts = {};
    for (const p of fmt.formatToParts(date)) {
        if (p.type === 'weekday') parts.weekday = p.value;
        else if (p.type !== 'literal') parts[p.type] = Number(p.value);
    }
    if (parts.hour === 24) parts.hour = 0;
    return parts;
}

function isFridayInZone(timeZone, date = new Date()) {
    return getZoneParts(date, timeZone).weekday === 'Fri';
}

function formatDateKey(timeZone, date = new Date()) {
    const p = getZoneParts(date, timeZone);
    return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

function formatHHMMInZone(timeZone, date = new Date()) {
    const p = getZoneParts(date, timeZone);
    return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

function zonedTimeToUtcMs(dateKey, hhmm, timeZone) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const [h, min] = hhmm.split(':').map(Number);
    const naiveUtc = Date.UTC(y, m - 1, d, h, min, 0, 0);

    const offsetAt = (ms) => {
        const p = getZoneParts(new Date(ms), timeZone);
        const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second, 0);
        return asUtc - ms;
    };

    const off1 = offsetAt(naiveUtc);
    const candidate = naiveUtc - off1;
    const off2 = offsetAt(candidate);
    return naiveUtc - off2;
}

function shiftDateKey(dateKey, days) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function addMinutes(timeStr, delta) {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    let total = h * 60 + m + (Number(delta) || 0);
    while (total < 0) total += 24 * 60;
    const newH = String(Math.floor(total / 60) % 24).padStart(2, '0');
    const newM = String(total % 60).padStart(2, '0');
    return `${newH}:${newM}`;
}

function subtractMinutes(timeStr, mins) {
    return addMinutes(timeStr, -(Number(mins) || 0));
}

function applyOffsets(timings, offsets) {
    if (!offsets || typeof offsets !== 'object') return timings;
    const out = {};
    for (const p of PRAYER_ORDER) {
        out[p] = timings[p] ? addMinutes(timings[p], offsets[p] || 0) : timings[p];
    }
    return out;
}

async function fetchFromAladhan({ city, country, method, school = '0' }) {
    let url =
        `https://api.aladhan.com/v1/timingsByCity` +
        `?city=${encodeURIComponent(city)}` +
        `&country=${encodeURIComponent(country)}` +
        `&method=${encodeURIComponent(method)}` +
        `&school=${encodeURIComponent(school ?? '0')}`;

    // Method 15 (Moonsighting Committee Worldwide) expects shafaq
    if (String(method) === '15') {
        url += '&shafaq=general';
    }

    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Aladhan API HTTP ${res.status}`);
    }
    const data = await res.json();
    if (data.code !== 200 || !data.data?.timings) {
        throw new Error(`Aladhan API error: ${data.status || data.code}`);
    }

    const timings = {};
    for (const p of PRAYER_ORDER) {
        const raw = data.data.timings[p];
        if (!raw) throw new Error(`Missing timing for ${p}`);
        timings[p] = raw.split(' ')[0];
    }

    const sunrise = data.data.timings.Sunrise ? data.data.timings.Sunrise.split(' ')[0] : null;
    const imsak = data.data.timings.Imsak
        ? data.data.timings.Imsak.split(' ')[0]
        : subtractMinutes(timings.Fajr, 10);
    const h = data.data.date?.hijri;
    const hijri = h
        ? {
            day: h.day,
            dayNumber: Number(h.day),
            monthNumber: Number(h.month?.number),
            monthAr: h.month?.ar || '',
            monthEn: h.month?.en || '',
            year: h.year,
            formattedAr: `${h.day} ${h.month?.ar || ''} ${h.year} هـ`.trim(),
            formattedEn: `${h.day} ${h.month?.en || ''} ${h.year} AH`.trim(),
        }
        : null;

    const timezone = data.data.meta?.timezone || 'Asia/Dubai';
    const latitude = Number(data.data.meta?.latitude);
    const longitude = Number(data.data.meta?.longitude);
    const qibla = (Number.isFinite(latitude) && Number.isFinite(longitude))
        ? calculateQibla(latitude, longitude)
        : null;
    const dateKey = formatDateKey(timezone);

    return {
        timings,
        sunrise,
        imsak,
        hijri,
        timezone,
        latitude: Number.isFinite(latitude) ? latitude : null,
        longitude: Number.isFinite(longitude) ? longitude : null,
        qibla,
        dateKey,
        fetchedAt: Date.now(),
    };
}

/**
 * Great-circle Qibla bearing in degrees clockwise from True North (Kaaba: 21.4225°N, 39.8262°E).
 */
function calculateQibla(latDeg, lonDeg) {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    const kaabaLat = toRad(21.4225);
    const kaabaLon = toRad(39.8262);
    const lat = toRad(latDeg);
    const lon = toRad(lonDeg);
    const dLon = kaabaLon - lon;
    const y = Math.sin(dLon);
    const x = Math.cos(lat) * Math.tan(kaabaLat) - Math.sin(lat) * Math.cos(dLon);
    const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
    const rounded = Math.round(bearing * 10) / 10;
    const dirsAr = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
    const dirsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(bearing / 45) % 8;
    return {
        degrees: rounded,
        dirAr: dirsAr[idx],
        dirEn: dirsEn[idx],
    };
}

async function getPrayerData(settings, { force = false } = {}) {
    const key = makeLocationKey(settings);
    let base = locationCache.get(key);

    const needsFetch = force || !base || base.dateKey !== formatDateKey(base.timezone);
    if (needsFetch) {
        if (inFlight.has(key)) {
            base = await inFlight.get(key);
        } else {
            const promise = fetchFromAladhan(settings)
                .then((result) => {
                    locationCache.set(key, result);
                    return result;
                })
                .finally(() => {
                    inFlight.delete(key);
                });
            inFlight.set(key, promise);
            base = await promise;
        }
    }

    return {
        ...base,
        timings: applyOffsets(base.timings, settings.offsets),
        rawTimings: base.timings,
        imsak: base.imsak ? addMinutes(base.imsak, settings.offsets?.Fajr || 0) : subtractMinutes(applyOffsets(base.timings, settings.offsets).Fajr, 10),
    };
}

function getCurrentPrayer(timings, timezone, now = new Date()) {
    const hhmm = formatHHMMInZone(timezone, now);
    let current = 'Isha';
    for (let i = PRAYER_ORDER.length - 1; i >= 0; i--) {
        const p = PRAYER_ORDER[i];
        if (timings[p] && hhmm >= timings[p]) {
            current = p;
            break;
        }
    }
    return current;
}

function getNextPrayer(currentKey) {
    const idx = PRAYER_ORDER.indexOf(currentKey);
    return PRAYER_ORDER[(idx + 1) % PRAYER_ORDER.length];
}

function getNextPrayerInfo(timings, timezone, now = new Date(), lang = 'ar') {
    const dateKey = formatDateKey(timezone, now);
    const hhmm = formatHHMMInZone(timezone, now);
    let nextKey = null;

    for (const p of PRAYER_ORDER) {
        if (timings[p] && timings[p] > hhmm) {
            nextKey = p;
            break;
        }
    }

    let isTomorrow = false;
    if (!nextKey) {
        nextKey = 'Fajr';
        isTomorrow = true;
    }

    const targetDateKey = isTomorrow ? shiftDateKey(dateKey, 1) : dateKey;
    const targetUtcMs = zonedTimeToUtcMs(targetDateKey, timings[nextKey], timezone);
    const diffMs = Math.max(0, targetUtcMs - now.getTime());
    const diffTotalMinutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffTotalMinutes / 60);
    const minutes = diffTotalMinutes % 60;

    let remainingText = '';
    if (lang === 'en') {
        if (hours > 0 && minutes > 0) remainingText = `${hours}h ${minutes}m`;
        else if (hours > 0) remainingText = `${hours}h`;
        else if (minutes > 0) remainingText = `${minutes}m`;
        else remainingText = 'less than a minute';
    } else {
        if (hours > 0 && minutes > 0) remainingText = `${hours} ساعة و ${minutes} دقيقة`;
        else if (hours > 0) remainingText = `${hours} ساعة`;
        else if (minutes > 0) remainingText = `${minutes} دقيقة`;
        else remainingText = 'أقل من دقيقة';
    }

    return {
        key: nextKey,
        info: PRAYERS[nextKey],
        time: timings[nextKey],
        hours,
        minutes,
        remainingText,
        unixSec: Math.floor(targetUtcMs / 1000),
        isTomorrow,
        timezone,
    };
}

module.exports = {
    makeLocationKey,
    formatDateKey,
    formatHHMMInZone,
    isFridayInZone,
    zonedTimeToUtcMs,
    shiftDateKey,
    addMinutes,
    subtractMinutes,
    applyOffsets,
    getPrayerData,
    calculateQibla,
    getCurrentPrayer,
    getNextPrayer,
    getNextPrayerInfo,
};
