// ─── Per-server prayer, adhkar, daily table & Kahf scheduler ─
const cron = require('node-cron');
const { PRAYER_ORDER } = require('./options');
const { getPrayerData, formatDateKey, isFridayInZone, zonedTimeToUtcMs } = require('./prayer');
const {
    sendPrePrayerReminder,
    sendPrayerNotification,
    sendDailySchedule,
    sendPostPrayerAdhkar,
    sendMorningAdhkar,
    sendEveningAdhkar,
    sendFridayKahf,
} = require('./messages');

const WINDOW_MS = 5 * 60 * 1000;

function createScheduler({ client, settingsStore, getDashboardUrl = () => '' }) {
    const sentByGuild = new Map();
    const pendingAdhkar = new Map();
    const initializedGuilds = new Set();

    function getSentSet(guildId) {
        let s = sentByGuild.get(guildId);
        if (!s) {
            s = new Set();
            sentByGuild.set(guildId, s);
        }
        return s;
    }

    function pruneSent(set, keepDateKeys) {
        for (const key of set) {
            const datePart = key.split(':')[0];
            if (!keepDateKeys.has(datePart)) {
                set.delete(key);
            }
        }
    }

    function resetGuildState(guildId) {
        initializedGuilds.delete(guildId);
        sentByGuild.delete(guildId);
        for (const [k, job] of pendingAdhkar.entries()) {
            if (job.guildId === guildId) pendingAdhkar.delete(k);
        }
    }

    function hasActiveFeature(settings) {
        if (!settings.channelId) return false;
        const hasPrayers = Array.isArray(settings.prayers) && settings.prayers.length > 0;
        const prayerEvents = hasPrayers && (settings.preReminder || settings.adhan || settings.afterPrayer);
        return Boolean(prayerEvents || settings.morning || settings.evening || settings.fridayKahf || settings.dailySchedule);
    }

    async function tickGuild(guild, now = new Date()) {
        const settings = settingsStore.get(guild.id);
        if (!hasActiveFeature(settings)) return;

        let data;
        try {
            data = await getPrayerData(settings);
        } catch (err) {
            console.error(`❌ تعذر جلب المواقيت للسيرفر ${guild.name}:`, err.message);
            return;
        }

        const { timings, sunrise, hijri, qibla, timezone } = data;
        const dateKey = formatDateKey(timezone, now);
        const nowMs = now.getTime();
        const sent = getSentSet(guild.id);
        const enabledPrayers = new Set(settings.prayers || PRAYER_ORDER);
        const isFirstInit = !initializedGuilds.has(guild.id);
        const dashboardUrl = getDashboardUrl();

        const preMs = (settings.preMinutes || 10) * 60 * 1000;
        const afterMs = (settings.afterMinutes || 25) * 60 * 1000;
        const morningMs = (settings.morningDelay || 27) * 60 * 1000;
        const eveningMs = (settings.eveningDelay || 27) * 60 * 1000;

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
                continue;
            }

            if (settings.preReminder && enabledPrayers.has(p)) {
                const key = `${dateKey}:${p}:pre`;
                const targetMs = adhanMs - preMs;
                if (!sent.has(key) && nowMs >= targetMs && nowMs < targetMs + WINDOW_MS && nowMs < adhanMs) {
                    sent.add(key);
                    sendPrePrayerReminder({
                        client, prayerKey: p, timings, timezone, settings, dashboardUrl,
                    }).catch((err) => {
                        console.error(`❌ خطأ في تذكير ما قبل ${p} (${guild.name}):`, err.message);
                    });
                }
            }

            const adhanKey = `${dateKey}:${p}:adhan`;
            if (!sent.has(adhanKey) && nowMs >= adhanMs && nowMs < adhanMs + WINDOW_MS) {
                sent.add(adhanKey);

                if (settings.adhan && enabledPrayers.has(p)) {
                    sendPrayerNotification({
                        client,
                        prayerKey: p,
                        timings,
                        sunrise,
                        hijri,
                        timezone,
                        settings,
                        dashboardUrl,
                    }).catch((err) => {
                        console.error(`❌ خطأ في تنبيه ${p} (${guild.name}):`, err.message);
                    });
                }

                if (settings.afterPrayer && enabledPrayers.has(p)) {
                    const sendAtMs = adhanMs + afterMs;
                    pendingAdhkar.set(`${guild.id}:${dateKey}:${p}:after`, {
                        guildId: guild.id,
                        type: 'after',
                        prayerKey: p,
                        sendAtMs,
                        expiresAtMs: sendAtMs + WINDOW_MS,
                    });
                }

                if (p === 'Fajr' && settings.morning) {
                    const sendAtMs = adhanMs + morningMs;
                    pendingAdhkar.set(`${guild.id}:${dateKey}:morning`, {
                        guildId: guild.id,
                        type: 'morning',
                        sendAtMs,
                        expiresAtMs: sendAtMs + WINDOW_MS,
                    });
                }

                if (p === 'Asr' && settings.evening) {
                    const sendAtMs = adhanMs + eveningMs;
                    pendingAdhkar.set(`${guild.id}:${dateKey}:evening`, {
                        guildId: guild.id,
                        type: 'evening',
                        sendAtMs,
                        expiresAtMs: sendAtMs + WINDOW_MS,
                    });
                }
            }

            if (!pendingAdhkar.has(`${guild.id}:${dateKey}:${p}:after`) && settings.afterPrayer && enabledPrayers.has(p)) {
                const key = `${dateKey}:${p}:after`;
                const targetMs = adhanMs + afterMs;
                if (!sent.has(key) && nowMs >= targetMs && nowMs < targetMs + WINDOW_MS) {
                    sent.add(key);
                    sendPostPrayerAdhkar({ client, prayerKey: p, settings }).catch((err) => {
                        console.error(`❌ خطأ في أذكار ما بعد ${p} (${guild.name}):`, err.message);
                    });
                }
            }
            if (p === 'Fajr' && settings.morning && !pendingAdhkar.has(`${guild.id}:${dateKey}:morning`)) {
                const key = `${dateKey}:morning`;
                const targetMs = adhanMs + morningMs;
                if (!sent.has(key) && nowMs >= targetMs && nowMs < targetMs + WINDOW_MS) {
                    sent.add(key);
                    sendMorningAdhkar({ client, settings }).catch((err) => {
                        console.error(`❌ خطأ في أذكار الصباح (${guild.name}):`, err.message);
                    });
                }
            }
            if (p === 'Asr' && settings.evening && !pendingAdhkar.has(`${guild.id}:${dateKey}:evening`)) {
                const key = `${dateKey}:evening`;
                const targetMs = adhanMs + eveningMs;
                if (!sent.has(key) && nowMs >= targetMs && nowMs < targetMs + WINDOW_MS) {
                    sent.add(key);
                    sendEveningAdhkar({ client, settings }).catch((err) => {
                        console.error(`❌ خطأ في أذكار المساء (${guild.name}):`, err.message);
                    });
                }
            }
        }

        // Daily full prayer schedule card auto-post
        if (settings.dailySchedule) {
            const schedTime = settings.dailyScheduleTime || '00:05';
            const dailyKey = `${dateKey}:daily`;
            const dailyMs = zonedTimeToUtcMs(dateKey, schedTime, timezone);
            if (isFirstInit) {
                if (nowMs >= dailyMs) sent.add(dailyKey);
            } else if (!sent.has(dailyKey) && nowMs >= dailyMs && nowMs < dailyMs + WINDOW_MS) {
                sent.add(dailyKey);
                sendDailySchedule({
                    client, timings, sunrise, hijri, timezone, qibla, settings, dashboardUrl,
                }).catch((err) => {
                    console.error(`❌ خطأ في الجدول اليومي (${guild.name}):`, err.message);
                });
            }
        }

        // Friday Surah Al-Kahf reminder at 09:00 local time
        if (settings.fridayKahf && isFridayInZone(timezone, now)) {
            const kahfKey = `${dateKey}:kahf`;
            const kahfMs = zonedTimeToUtcMs(dateKey, '09:00', timezone);
            if (isFirstInit) {
                if (nowMs >= kahfMs) sent.add(kahfKey);
            } else if (!sent.has(kahfKey) && nowMs >= kahfMs && nowMs < kahfMs + WINDOW_MS) {
                sent.add(kahfKey);
                sendFridayKahf({ client, settings }).catch((err) => {
                    console.error(`❌ خطأ في تذكير سورة الكهف (${guild.name}):`, err.message);
                });
            }
        }

        if (isFirstInit) {
            initializedGuilds.add(guild.id);
        }

        pruneSent(sent, new Set([dateKey]));
    }

    function processPendingAdhkar(nowMs) {
        for (const [jobKey, job] of pendingAdhkar.entries()) {
            if (nowMs > job.expiresAtMs) {
                pendingAdhkar.delete(jobKey);
                continue;
            }
            if (nowMs < job.sendAtMs) continue;

            pendingAdhkar.delete(jobKey);
            const settings = settingsStore.get(job.guildId);
            if (!settings.channelId) continue;

            const sent = getSentSet(job.guildId);
            const shortKey = jobKey.slice(job.guildId.length + 1);
            sent.add(shortKey);

            if (job.type === 'after' && settings.afterPrayer) {
                sendPostPrayerAdhkar({ client, prayerKey: job.prayerKey, settings }).catch((err) => {
                    console.error(`❌ خطأ في أذكار ما بعد الصلاة (${job.guildId}):`, err.message);
                });
            } else if (job.type === 'morning' && settings.morning) {
                sendMorningAdhkar({ client, settings }).catch((err) => {
                    console.error(`❌ خطأ في أذكار الصباح (${job.guildId}):`, err.message);
                });
            } else if (job.type === 'evening' && settings.evening) {
                sendEveningAdhkar({ client, settings }).catch((err) => {
                    console.error(`❌ خطأ في أذكار المساء (${job.guildId}):`, err.message);
                });
            }
        }
    }

    async function tick(now = new Date()) {
        processPendingAdhkar(now.getTime());
        for (const guild of client.guilds.cache.values()) {
            await tickGuild(guild, now);
        }
    }

    function start() {
        tick(new Date()).catch((err) => console.error('❌ خطأ في التهيئة الأولية للمجدول:', err));

        const task = cron.schedule('* * * * *', () => {
            tick(new Date()).catch((err) => console.error('❌ خطأ في المجدول:', err));
        });

        console.log('⏰ المجدول متعدد السيرفرات شغّال — كل سيرفر بإمارته/مدينته وتحديث يومي تلقائي\n');
        return task;
    }

    return {
        start,
        tick,
        tickGuild,
        resetGuildState,
    };
}

module.exports = { createScheduler };
