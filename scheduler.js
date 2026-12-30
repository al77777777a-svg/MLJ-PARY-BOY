// ─── Multi-Server Scheduler: Prayers, Voice Adhan, Clock, Ramadan & Occasions ─
const cron = require('node-cron');
const { PRAYERS, PRAYER_ORDER } = require('./options');
const { isRamadan, getOccasionToday, isWhiteDay } = require('./islamic-events');
const { getPrayerData, formatDateKey, isFridayInZone, zonedTimeToUtcMs, getNextPrayerInfo } = require('./prayer');
const {
    sendPrePrayerReminder,
    sendPrayerNotification,
    sendSuhoorReminder,
    sendOccasionGreeting,
    sendFastingReminder,
    sendDailySchedule,
    sendPostPrayerAdhkar,
    sendMorningAdhkar,
    sendEveningAdhkar,
    sendFridayKahf,
} = require('./messages');

const WINDOW_MS = 5 * 60 * 1000;
const STATUS_RENAME_COOLDOWN_MS = 10 * 60 * 1000; // Discord rate limit: 2 renames / 10 min

function createScheduler({ client, settingsStore, voiceManager = null, getDashboardUrl = () => '' }) {
    const sentByGuild = new Map();
    const pendingAdhkar = new Map();
    const initializedGuilds = new Set();
    const lastStatusRename = new Map(); // guildId -> { name, atMs }
    const recentLogs = []; // Ring buffer for Owner Super-Panel

    function pushLog(entry) {
        recentLogs.unshift({ at: Date.now(), ...entry });
        if (recentLogs.length > 30) recentLogs.length = 30;
    }

    function getSentSet(guildId) {
        let s = sentByGuild.get(guildId);
        if (!s) { s = new Set(); sentByGuild.set(guildId, s); }
        return s;
    }

    function pruneSent(set, keepDateKeys) {
        for (const key of set) {
            if (!keepDateKeys.has(key.split(':')[0])) set.delete(key);
        }
    }

    function resetGuildState(guildId) {
        initializedGuilds.delete(guildId);
        sentByGuild.delete(guildId);
        for (const [k, job] of pendingAdhkar.entries()) {
            if (job.guildId === guildId) pendingAdhkar.delete(k);
        }
    }

    async function maybeUpdateStatusChannel(guild, settings, data, now) {
        if (!settings.statusChannelId) return;
        const ch = guild.channels?.cache?.get(settings.statusChannelId);
        if (!ch || typeof ch.setName !== 'function') return;

        const next = getNextPrayerInfo(data.timings, data.timezone, now, settings.lang);
        const inRamadan = settings.ramadanMode !== false && isRamadan(data.hijri);
        const label = inRamadan && next.key === 'Maghrib'
            ? (settings.lang === 'en' ? 'Iftar' : 'الإفطار')
            : (settings.lang === 'en' ? next.info.en : next.info.ar);
        const desiredName = `${inRamadan && next.key === 'Maghrib' ? '🌙' : next.info.emoji} ${label} • ${next.time}`.slice(0, 100);

        const prev = lastStatusRename.get(guild.id);
        const nowMs = now.getTime();
        if (prev && (prev.name === desiredName || nowMs - prev.atMs < STATUS_RENAME_COOLDOWN_MS)) return;

        lastStatusRename.set(guild.id, { name: desiredName, atMs: nowMs });
        try {
            if (ch.name !== desiredName) await ch.setName(desiredName);
        } catch (err) {
            console.warn(`⚠️ تعذر تحديث اسم قناة التوقيت في ${guild.name}:`, err.message);
        }
    }

    function hasActiveFeature(settings) {
        if (settings.statusChannelId) return true;
        if (settings.voiceAdhan && settings.voiceChannelId) return true;
        if (!settings.channelId) return false;
        const hasPrayers = Array.isArray(settings.prayers) && settings.prayers.length > 0;
        return Boolean(
            (hasPrayers && (settings.preReminder || settings.adhan || settings.afterPrayer)) ||
            settings.morning || settings.evening || settings.fridayKahf ||
            settings.dailySchedule || settings.ramadanMode || settings.autoOccasions ||
            settings.whiteDaysReminder || settings.monThuFasting
        );
    }

    async function tickGuild(guild, now = new Date()) {
        const settings = settingsStore.get(guild.id);
        if (!hasActiveFeature(settings)) return;

        let data;
        try { data = await getPrayerData(settings); }
        catch (err) { console.error(`❌ تعذر جلب المواقيت لـ ${guild.name}:`, err.message); return; }

        const { timings, sunrise, imsak, hijri, qibla, timezone } = data;
        const dateKey = formatDateKey(timezone, now);
        const nowMs = now.getTime();
        const sent = getSentSet(guild.id);
        const enabledPrayers = new Set(settings.prayers || PRAYER_ORDER);
        const isFirstInit = !initializedGuilds.has(guild.id);
        const dashboardUrl = getDashboardUrl();
        const inRamadan = settings.ramadanMode !== false && isRamadan(hijri);

        // Live Voice Channel Prayer Clock
        maybeUpdateStatusChannel(guild, settings, data, now).catch(() => {});

        if (!settings.channelId && !(settings.voiceAdhan && settings.voiceChannelId)) {
            if (isFirstInit) initializedGuilds.add(guild.id);
            return;
        }

        const preMs = (settings.preMinutes || 10) * 60 * 1000;
        const afterMs = (settings.afterMinutes || 25) * 60 * 1000;
        const morningMs = (settings.morningDelay || 27) * 60 * 1000;
        const eveningMs = (settings.eveningDelay || 27) * 60 * 1000;
        const suhoorMs = (settings.suhoorMinutes || 30) * 60 * 1000;

        for (const p of PRAYER_ORDER) {
            const timeStr = timings[p];
            if (!timeStr) continue;
            const adhanMs = zonedTimeToUtcMs(dateKey, timeStr, timezone);

            if (isFirstInit) {
                if (nowMs >= adhanMs - preMs) sent.add(`${dateKey}:${p}:pre`);
                if (nowMs >= adhanMs) sent.add(`${dateKey}:${p}:adhan`);
                if (nowMs >= adhanMs + afterMs) sent.add(`${dateKey}:${p}:after`);
                if (p === 'Fajr' && nowMs >= adhanMs + morningMs) sent.add(`${dateKey}:morning`);
                if (p === 'Asr' && nowMs >= adhanMs + eveningMs) sent.add(`${dateKey}:evening`);
                if (p === 'Fajr' && nowMs >= adhanMs - suhoorMs) sent.add(`${dateKey}:suhoor`);
                continue;
            }

            // Ramadan Suhoor reminder
            if (p === 'Fajr' && inRamadan && settings.channelId) {
                const key = `${dateKey}:suhoor`;
                const targetMs = adhanMs - suhoorMs;
                if (!sent.has(key) && nowMs >= targetMs && nowMs < targetMs + WINDOW_MS && nowMs < adhanMs) {
                    sent.add(key);
                    sendSuhoorReminder({ client, imsak, fajr: timeStr, hijri, settings, dashboardUrl })
                        .then(() => pushLog({ guild: guild.name, event: 'سحور رمضان', ok: true }))
                        .catch((err) => pushLog({ guild: guild.name, event: 'سحور رمضان', ok: false, error: err.message }));
                }
            }

            // Pre-prayer reminder
            if (settings.preReminder && settings.channelId && enabledPrayers.has(p)) {
                const key = `${dateKey}:${p}:pre`;
                const targetMs = adhanMs - preMs;
                if (!sent.has(key) && nowMs >= targetMs && nowMs < targetMs + WINDOW_MS && nowMs < adhanMs) {
                    sent.add(key);
                    sendPrePrayerReminder({ client, prayerKey: p, timings, timezone, settings, dashboardUrl })
                        .catch((err) => console.error(`❌ تذكير ${p} (${guild.name}):`, err.message));
                }
            }

            // Adhan text + Voice Adhan + follow-up adhkar
            const adhanKey = `${dateKey}:${p}:adhan`;
            if (!sent.has(adhanKey) && nowMs >= adhanMs && nowMs < adhanMs + WINDOW_MS) {
                sent.add(adhanKey);

                if (settings.adhan && settings.channelId && enabledPrayers.has(p)) {
                    sendPrayerNotification({
                        client, prayerKey: p, timings, sunrise, imsak, hijri, timezone, settings, dashboardUrl,
                    })
                        .then(() => pushLog({ guild: guild.name, event: `${PRAYERS[p].ar} (${timeStr})`, ok: true }))
                        .catch((err) => {
                            pushLog({ guild: guild.name, event: `${PRAYERS[p].ar}`, ok: false, error: err.message });
                            console.error(`❌ أذان ${p} (${guild.name}):`, err.message);
                        });
                }

                // Voice Adhan join & play
                if (voiceManager && settings.voiceAdhan && settings.voiceChannelId && enabledPrayers.has(p)) {
                    voiceManager.resolveVoiceChannel(settings.voiceChannelId).then((vc) => {
                        if (vc) voiceManager.playAdhanInChannel(vc);
                    }).catch(() => {});
                }

                if (settings.afterPrayer && settings.channelId && enabledPrayers.has(p)) {
                    const sendAtMs = adhanMs + afterMs;
                    pendingAdhkar.set(`${guild.id}:${dateKey}:${p}:after`, { guildId: guild.id, type: 'after', prayerKey: p, sendAtMs, expiresAtMs: sendAtMs + WINDOW_MS });
                }
                if (p === 'Fajr' && settings.morning && settings.channelId) {
                    const sendAtMs = adhanMs + morningMs;
                    pendingAdhkar.set(`${guild.id}:${dateKey}:morning`, { guildId: guild.id, type: 'morning', sendAtMs, expiresAtMs: sendAtMs + WINDOW_MS });
                }
                if (p === 'Asr' && settings.evening && settings.channelId) {
                    const sendAtMs = adhanMs + eveningMs;
                    pendingAdhkar.set(`${guild.id}:${dateKey}:evening`, { guildId: guild.id, type: 'evening', sendAtMs, expiresAtMs: sendAtMs + WINDOW_MS });
                }
            }
        }

        // Daily full schedule auto-post
        if (settings.dailySchedule && settings.channelId) {
            const dailyKey = `${dateKey}:daily`;
            const dailyMs = zonedTimeToUtcMs(dateKey, settings.dailyScheduleTime || '00:05', timezone);
            if (isFirstInit) { if (nowMs >= dailyMs) sent.add(dailyKey); }
            else if (!sent.has(dailyKey) && nowMs >= dailyMs && nowMs < dailyMs + WINDOW_MS) {
                sent.add(dailyKey);
                sendDailySchedule({ client, timings, sunrise, imsak, hijri, timezone, qibla, settings, dashboardUrl })
                    .then(() => pushLog({ guild: guild.name, event: 'الجدول اليومي', ok: true }))
                    .catch(() => {});
            }
        }

        // Friday Surah Al-Kahf (09:00 local)
        if (settings.fridayKahf && settings.channelId && isFridayInZone(timezone, now)) {
            const kahfKey = `${dateKey}:kahf`;
            const kahfMs = zonedTimeToUtcMs(dateKey, '09:00', timezone);
            if (isFirstInit) { if (nowMs >= kahfMs) sent.add(kahfKey); }
            else if (!sent.has(kahfKey) && nowMs >= kahfMs && nowMs < kahfMs + WINDOW_MS) {
                sent.add(kahfKey);
                sendFridayKahf({ client, settings }).catch(() => {});
            }
        }

        // Islamic Occasion Auto-Greetings (08:00 local)
        if (settings.autoOccasions !== false && settings.channelId && hijri) {
            const occ = getOccasionToday(hijri);
            if (occ) {
                const occKey = `${dateKey}:occ:${occ.id}`;
                const occMs = zonedTimeToUtcMs(dateKey, '08:00', timezone);
                if (isFirstInit) { if (nowMs >= occMs) sent.add(occKey); }
                else if (!sent.has(occKey) && nowMs >= occMs && nowMs < occMs + WINDOW_MS) {
                    sent.add(occKey);
                    sendOccasionGreeting({ client, occasion: occ, hijri, settings, dashboardUrl })
                        .then(() => pushLog({ guild: guild.name, event: occ.title, ok: true }))
                        .catch(() => {});
                }
            }
        }

        // White Days (13, 14, 15 Hijri) reminder (20:00 the night before? or 08:00 day of)
        if (settings.whiteDaysReminder && settings.channelId && hijri && !inRamadan && isWhiteDay(hijri)) {
            const key = `${dateKey}:white`;
            const ms = zonedTimeToUtcMs(dateKey, '07:30', timezone);
            if (isFirstInit) { if (nowMs >= ms) sent.add(key); }
            else if (!sent.has(key) && nowMs >= ms && nowMs < ms + WINDOW_MS) {
                sent.add(key);
                sendFastingReminder({
                    client, title: `🤍 الأيام البيض (${hijri.day} ${hijri.monthAr})`,
                    desc: 'تذكير بصيام الأيام البيض — صيام ثلاثة أيام من كل شهر كصيام الدهر.', settings,
                }).catch(() => {});
            }
        }

        // Sunnah Mon / Thu fasting reminder (20:00 Sun/Wed evening)
        if (settings.monThuFasting && settings.channelId && !inRamadan) {
            const wk = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short' }).format(now);
            if (wk === 'Sun' || wk === 'Wed') {
                const key = `${dateKey}:fasting`;
                const ms = zonedTimeToUtcMs(dateKey, '20:00', timezone);
                if (isFirstInit) { if (nowMs >= ms) sent.add(key); }
                else if (!sent.has(key) && nowMs >= ms && nowMs < ms + WINDOW_MS) {
                    sent.add(key);
                    sendFastingReminder({
                        client,
                        title: wk === 'Sun' ? '🌙 تذكير صيام يوم الإثنين' : '🌙 تذكير صيام يوم الخميس',
                        desc: 'تُعرض الأعمال يومي الإثنين والخميس — صيام سنّة مبارك.', settings,
                    }).catch(() => {});
                }
            }
        }

        if (isFirstInit) initializedGuilds.add(guild.id);
        pruneSent(sent, new Set([dateKey]));
    }

    function processPendingAdhkar(nowMs) {
        for (const [jobKey, job] of pendingAdhkar.entries()) {
            if (nowMs > job.expiresAtMs) { pendingAdhkar.delete(jobKey); continue; }
            if (nowMs < job.sendAtMs) continue;
            pendingAdhkar.delete(jobKey);
            const settings = settingsStore.get(job.guildId);
            if (!settings.channelId) continue;
            getSentSet(job.guildId).add(jobKey.slice(job.guildId.length + 1));

            if (job.type === 'after' && settings.afterPrayer) sendPostPrayerAdhkar({ client, prayerKey: job.prayerKey, settings }).catch(() => {});
            else if (job.type === 'morning' && settings.morning) sendMorningAdhkar({ client, settings }).catch(() => {});
            else if (job.type === 'evening' && settings.evening) sendEveningAdhkar({ client, settings }).catch(() => {});
        }
    }

    async function tick(now = new Date()) {
        processPendingAdhkar(now.getTime());
        for (const guild of client.guilds.cache.values()) {
            await tickGuild(guild, now);
        }
    }

    function start() {
        tick(new Date()).catch((err) => console.error('❌ التهيئة الأولية:', err));
        const task = cron.schedule('* * * * *', () => tick(new Date()).catch((err) => console.error('❌ المجدول:', err)));
        console.log('⏰ المجدول شغّال — 5 ثيمات صلاة + رمضان + أعياد + صوت + ساعة التوقيت\n');
        return task;
    }

    return { start, tick, tickGuild, resetGuildState, getRecentLogs: () => [...recentLogs] };
}

module.exports = { createScheduler };
