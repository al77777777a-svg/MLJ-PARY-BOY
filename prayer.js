// ─── Prayer times & timezone helpers (cached per location/date) ───
const { PRAYERS, PRAYER_ORDER } = require('./options');

const locationCache = new Map(); // cacheKey -> { dateKey, timezone, timings, fetchedAt }
const inFlight = new Map();      // cacheKey -> Promise

function makeLocationKey({ city, country, method }) {
    return `${String(city).trim().toLowerCase()}|${String(country).trim().toUpperCase()}|${String(method).trim()}`;
}

function getZoneParts(date, timeZone) {
    const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
    const parts = {};
    for (const p of fmt.formatToParts(date)) {
        if (p.type !== 'literal') parts[p.type] = Number(p.value);
    }
    if (parts.hour === 24) parts.hour = 0;
    return parts;
}

function formatDateKey(timeZone, date = new Date()) {
    const p = getZoneParts(date, timeZone);
    return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

function formatHHMMInZone(timeZone, date = new Date()) {
    const p = getZoneParts(date, timeZone);
    return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

/**
 * Converts a local calendar date + HH:MM in an IANA timezone into an exact UTC epoch ms timestamp.
 */
function zonedTimeToUtcMs(dateKey, hhmm, timeZone) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const [h, min] = hhmm.split(':').map(Number);
    const naiveUtc = Date.UTC(y, m - 1, d, h, min, 0, 0);

    // Estimate timezone offset at naiveUtc, then refine once for DST boundaries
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

function subtractMinutes(timeStr, mins) {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    let total = h * 60 + m - mins;
    while (total < 0) total += 24 * 60;
    const newH = String(Math.floor(total / 60) % 24).padStart(2, '0');
    const newM = String(total % 60).padStart(2, '0');
    return `${newH}:${newM}`;
}

async function fetchFromAladhan({ city, country, method }) {
    const url =
        `https://api.aladhan.com/v1/timingsByCity` +
        `?city=${encodeURIComponent(city)}` +
        `&country=${encodeURIComponent(country)}` +
        `&method=${encodeURIComponent(method)}`;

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

    const timezone = data.data.meta?.timezone || 'Asia/Dubai';
    const dateKey = formatDateKey(timezone);

    return {
        timings,
        timezone,
        dateKey,
        fetchedAt: Date.now(),
    };
}

async function getPrayerData(settings, { force = false } = {}) {
    const key = makeLocationKey(settings);
    const cached = locationCache.get(key);

    if (!force && cached) {
        const currentDateKey = formatDateKey(cached.timezone);
        if (cached.dateKey === currentDateKey) {
            return cached;
        }
    }

    if (inFlight.has(key)) {
        return inFlight.get(key);
    }

    const promise = fetchFromAladhan(settings)
        .then((result) => {
            locationCache.set(key, result);
            return result;
        })
        .finally(() => {
            inFlight.delete(key);
        });

    inFlight.set(key, promise);
    return promise;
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

function getNextPrayerInfo(timings, timezone, now = new Date()) {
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
    if (hours > 0 && minutes > 0) {
        remainingText = `${hours} ساعة و ${minutes} دقيقة`;
    } else if (hours > 0 && minutes === 0) {
        remainingText = `${hours} ساعة`;
    } else if (hours === 0 && minutes > 0) {
        remainingText = `${minutes} دقيقة`;
    } else {
        remainingText = 'أقل من دقيقة';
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
    zonedTimeToUtcMs,
    shiftDateKey,
    subtractMinutes,
    getPrayerData,
    getCurrentPrayer,
    getNextPrayer,
    getNextPrayerInfo,
};
