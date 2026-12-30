// ─── Prayer notification, schedule, adhkar & info senders ──
const path = require('path');
const fs = require('fs');
const {
    EmbedBuilder,
    AttachmentBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require('discord.js');
const { postPrayerAdhkar, morningAdhkar, eveningAdhkar, fridayKahf, getRandomDua } = require('./adhkar');
const {
    APP_NAME,
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
    formatMention,
    isValidHttpUrl,
    hexToInt,
    applyTemplate,
    buildFooterText,
} = require('./options');
const { getNextPrayer, zonedTimeToUtcMs, formatDateKey, shiftDateKey, formatHHMMInZone } = require('./prayer');
const { getCountry, getCityDisplay } = require('./countries');

const ADHAN_FILE = path.join(__dirname, 'adhan.mp3');

function makeDashboardRow(dashboardUrl, guildId, lang = 'ar') {
    if (!dashboardUrl || !isValidHttpUrl(dashboardUrl)) return null;
    const base = dashboardUrl.replace(/\/+$/, '');
    const targetUrl = guildId ? `${base}/server/${guildId}` : base;
    try {
        const btn = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setURL(targetUrl)
            .setLabel(lang === 'en' ? '⚙️ Edit Settings' : '⚙️ لوحة التحكم');
        return new ActionRowBuilder().addComponents(btn);
    } catch {
        return null;
    }
}

function resolveEmbedBannerUrl(settings, prayerKey, dashboardUrl) {
    // Explicit custom imageUrl always wins if bannerMode is 'custom' or legacy imageUrl is set without auto
    const mode = settings.embedBannerMode || (settings.imageUrl ? 'custom' : 'auto');
    if (mode === 'none') return null;
    if (mode === 'custom') {
        return settings.imageUrl && isValidHttpUrl(settings.imageUrl) ? settings.imageUrl : null;
    }
    const base = dashboardUrl && isValidHttpUrl(dashboardUrl) ? dashboardUrl.replace(/\/+$/, '') : '';
    if (!base) return null;

    if (mode === 'twilight') return `${base}/assets/banner-twilight.jpg`;
    if (mode === 'dawn') return `${base}/assets/banner-dawn.jpg`;
    if (mode === 'day') return `${base}/assets/banner-day.jpg`;

    // 'auto' rotates photorealistic mosque banner to match time of prayer
    if (prayerKey === 'Fajr') return `${base}/assets/banner-dawn.jpg`;
    if (prayerKey === 'Dhuhr' || prayerKey === 'Asr') return `${base}/assets/banner-day.jpg`;
    return `${base}/assets/banner-twilight.jpg`;
}

function formatLocationBadge(settings) {
    const country = getCountry(settings.country);
    const flag = country ? country.flag : '🌍';
    const isEn = settings.lang === 'en';
    const cityLabel = isEn ? settings.city : getCityDisplay(settings.country, settings.city);
    const countryLabel = country ? (isEn ? country.en : country.ar) : settings.country;
    return `${flag} ${cityLabel}، ${countryLabel}`;
}

function computeNextUnix(timings, nextKey, timezone, now = new Date()) {
    if (!timings || !timings[nextKey] || !timezone) return null;
    const dateKey = formatDateKey(timezone, now);
    const hhmm = formatHHMMInZone(timezone, now);
    const isTomorrow = timings[nextKey] <= hhmm;
    const targetDateKey = isTomorrow ? shiftDateKey(dateKey, 1) : dateKey;
    return Math.floor(zonedTimeToUtcMs(targetDateKey, timings[nextKey], timezone) / 1000);
}

async function resolveChannel(client, targetChannel) {
    if (!targetChannel) return null;
    if (typeof targetChannel === 'object' && targetChannel.id && typeof targetChannel.send === 'function') {
        return targetChannel;
    }
    try {
        const ch = client.channels.cache.get(targetChannel) || await client.channels.fetch(targetChannel);
        return ch && typeof ch.send === 'function' ? ch : null;
    } catch (err) {
        console.error(`❌ تعذر الوصول للقناة ${targetChannel}:`, err.message);
        return null;
    }
}

function applyThumb(embed, settings, guild, dashboardUrl) {
    const thumbMode = settings.thumbnailMode || 'logo';
    const base = dashboardUrl && isValidHttpUrl(dashboardUrl) ? dashboardUrl.replace(/\/+$/, '') : '';
    if (thumbMode === 'server') {
        const serverIcon = guild?.iconURL({ size: 512 });
        if (serverIcon) embed.setThumbnail(serverIcon);
    } else if (thumbMode === 'logo' && base) {
        embed.setThumbnail(`${base}/assets/logo.jpg`);
    } else if (thumbMode === 'custom' && settings.thumbnailUrl && isValidHttpUrl(settings.thumbnailUrl)) {
        embed.setThumbnail(settings.thumbnailUrl);
    }
}

async function sendPrePrayerReminder({ client, channel, prayerKey, timings, timezone, settings, dashboardUrl }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const isEn = settings.lang === 'en';
    const prayer = PRAYERS[prayerKey];
    const pName = isEn ? prayer.en : prayer.ar;
    const curTime = timings[prayerKey] || '--:--';
    const mins = settings.preMinutes || 10;
    const loc = formatLocationBadge(settings);
    const unix = timezone ? computeNextUnix(timings, prayerKey, timezone) : null;

    const embed = new EmbedBuilder()
        .setAuthor({ name: isEn ? `Upcoming Prayer • ${loc}` : `تذكير قبل الأذان • ${loc}` })
        .setTitle(isEn ? `⏳ ${pName} prayer is in ${mins} min ${prayer.emoji}` : `⏳ اقترب موعد صلاة ${pName} ${prayer.emoji}`)
        .setDescription(
            isEn
                ? `> Prepare for **${pName}** prayer at **\`${curTime}\`**${unix ? ` (<t:${unix}:R>)` : ''}`
                : `> باقي **${mins} دقائق** على أذان **صلاة ${pName}**\n> 🕐 الموعد: **\`${curTime}\`**${unix ? ` • <t:${unix}:R>` : ''}`
        )
        .setColor(0xE8A838)
        .setFooter({ text: buildFooterText(settings.embedFooter) });

    if (settings.showTimestamp !== false) embed.setTimestamp();
    applyThumb(embed, settings, target.guild, dashboardUrl);

    const payload = { embeds: [embed], allowedMentions: { parse: [] } };
    if (settings.showDashboardButton && dashboardUrl) {
        const row = makeDashboardRow(dashboardUrl, target.guild?.id, settings.lang);
        if (row) payload.components = [row];
    }

    await target.send(payload);
    console.log(`⏳ تم إرسال تذكير ما قبل أذان ${prayer.ar} في ${target.guild?.name || target.id}`);
}

async function sendPrayerNotification({
    client,
    channel,
    prayerKey,
    timings,
    sunrise,
    hijri,
    timezone,
    settings,
    dashboardUrl,
}) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const isEn = settings.lang === 'en';
    const prayer = PRAYERS[prayerKey];
    const nextKey = getNextPrayer(prayerKey);
    const nextPrayer = PRAYERS[nextKey];
    const pName = isEn ? prayer.en : prayer.ar;
    const nName = isEn ? nextPrayer.en : nextPrayer.ar;
    const curTime = timings[prayerKey] || '--:--';
    const nxtTime = timings[nextKey] || '--:--';
    const cityLabel = isEn ? settings.city : getCityDisplay(settings.country, settings.city);
    const loc = formatLocationBadge(settings);
    const style = settings.embedStyle || 'luxury';
    const nextUnix = settings.showCountdown !== false ? computeNextUnix(timings, nextKey, timezone) : null;

    const vars = {
        prayer: pName,
        emoji: prayer.emoji,
        time: curTime,
        next: nName,
        nextTime: nxtTime,
        city: cityLabel,
        country: settings.country,
    };

    const files = [];
    if (settings.adhanAudio !== false && fs.existsSync(ADHAN_FILE)) {
        files.push(new AttachmentBuilder(ADHAN_FILE, { name: 'adhan.mp3' }));
    }

    const defaultTitle = isEn
        ? 'It is now time for {prayer} prayer {emoji}'
        : 'حـان الآن موعد صلاة {prayer} {emoji}';
    const title = applyTemplate(settings.adhanTitle || defaultTitle, vars);
    const customMsg = applyTemplate(settings.customMessage || '', vars).trim();

    const embed = new EmbedBuilder()
        .setColor(hexToInt(settings.embedColor, 0xE5BF52))
        .setFooter({ text: buildFooterText(settings.embedFooter || `${loc}`) });

    if (settings.showTimestamp !== false) embed.setTimestamp();

    const authorText = settings.embedAuthor && String(settings.embedAuthor).trim()
        ? applyTemplate(settings.embedAuthor, vars).slice(0, 100)
        : (isEn ? `${APP_NAME} • ${loc}` : `🕌 نداء الصلاة • ${loc}`);

    if (style === 'minimal') {
        embed
            .setTitle(title)
            .setDescription(
                [
                    customMsg ? `> *${customMsg}*` : '',
                    isEn
                        ? `${prayer.emoji} **${pName}:** \`${curTime}\`  •  ${nextPrayer.emoji} **${nName}:** \`${nxtTime}\`${nextUnix ? ` (<t:${nextUnix}:R>)` : ''}`
                        : `${prayer.emoji} **${pName}:** \`${curTime}\`  ┆  ${nextPrayer.emoji} **${nName}:** \`${nxtTime}\`${nextUnix ? ` (<t:${nextUnix}:R>)` : ''}`,
                    settings.showHijriDate !== false && hijri
                        ? `📅 *${isEn ? hijri.formattedEn : hijri.formattedAr}*`
                        : '',
                ].filter(Boolean).join('\n')
            );
    } else if (style === 'detailed') {
        const lines = PRAYER_ORDER.map((k) => {
            const info = PRAYERS[k];
            const nm = isEn ? info.en : info.ar;
            const tm = timings[k] || '--:--';
            if (k === prayerKey) return `🔔 **${info.emoji} ${nm}** — **\`${tm}\`** ← *${isEn ? 'NOW' : 'الآن'}*`;
            const passed = tm < curTime;
            return `${passed ? '✅' : '⬜'} ${info.emoji} ${nm} — \`${tm}\``;
        });
        if (settings.showSunrise && sunrise) {
            lines.splice(1, 0, `🌤️ ${isEn ? 'Sunrise' : 'الشروق'} — \`${sunrise}\``);
        }
        embed
            .setAuthor({ name: authorText })
            .setTitle(title)
            .setDescription(
                [
                    customMsg ? `> *${customMsg}*\n` : `> *${getRandomDua()}*\n`,
                    lines.join('\n'),
                    nextUnix ? `\n⏳ **${isEn ? `Next (${nName})` : `القادمة (${nName})`}:** <t:${nextUnix}:R>` : '',
                    settings.showHijriDate !== false && hijri ? `📅 **${isEn ? 'Hijri' : 'التاريخ الهجري'}:** ${isEn ? hijri.formattedEn : hijri.formattedAr}` : '',
                ].filter(Boolean).join('\n')
            );
    } else if (style === 'classic') {
        embed
            .setAuthor({ name: authorText })
            .setTitle(title)
            .addFields(
                { name: isEn ? `Current (${pName})` : `الصلاة الحالية (${pName})`, value: `**\`${curTime}\`**`, inline: true },
                { name: isEn ? `Next (${nName})` : `الصلاة القادمة (${nName})`, value: `**\`${nxtTime}\`**${nextUnix ? `\n<t:${nextUnix}:R>` : ''}`, inline: true }
            );
        if (customMsg) embed.setDescription(`> ${customMsg}`);
        if (settings.showSunrise && sunrise) {
            embed.addFields({ name: isEn ? 'Sunrise 🌤️' : 'الشروق 🌤️', value: `\`${sunrise}\``, inline: true });
        }
        if (settings.showHijriDate !== false && hijri) {
            embed.addFields({ name: isEn ? 'Hijri Date 📅' : 'التاريخ الهجري 📅', value: isEn ? hijri.formattedEn : hijri.formattedAr, inline: false });
        }
    } else {
        // ── 'luxury' (Default jaw-dropping style) ──
        const quote = customMsg || (isEn ? 'Keep up your prayers — peace and blessings upon you.' : 'أَقِمِ الصَّلَاةَ لِذِكْرِي • حيَّ على الصلاة، حيَّ على الفلاح 🤲');
        embed
            .setAuthor({ name: authorText })
            .setTitle(`✦  ${title}  ✦`)
            .setDescription(`> *${quote}*\n────────────────────────`)
            .addFields(
                {
                    name: isEn ? `${prayer.emoji} ${pName} (Now)` : `${prayer.emoji} الآن • ${pName}`,
                    value: `### \`${curTime}\``,
                    inline: true,
                },
                {
                    name: isEn ? `${nextPrayer.emoji} Next • ${nName}` : `${nextPrayer.emoji} القادمة • ${nName}`,
                    value: `### \`${nxtTime}\`${nextUnix ? `\n<t:${nextUnix}:R>` : ''}`,
                    inline: true,
                }
            );

        if (settings.showSunrise && sunrise) {
            embed.addFields({
                name: isEn ? '🌤️ Sunrise' : '🌤️ الشروق',
                value: `\`${sunrise}\``,
                inline: true,
            });
        }
        if (settings.showHijriDate !== false && hijri) {
            embed.addFields({
                name: isEn ? '📅 Hijri Date' : '📅 التاريخ الهجري',
                value: `**${isEn ? hijri.formattedEn : hijri.formattedAr}**`,
                inline: false,
            });
        }
    }

    applyThumb(embed, settings, target.guild, dashboardUrl);

    if (style !== 'minimal') {
        const bannerUrl = resolveEmbedBannerUrl(settings, prayerKey, dashboardUrl);
        if (bannerUrl) embed.setImage(bannerUrl);
    }

    const { content, allowedMentions } = formatMention(settings.mention);
    const payload = { embeds: [embed], files, allowedMentions };
    if (content) payload.content = content;

    if (settings.showDashboardButton && dashboardUrl) {
        const row = makeDashboardRow(dashboardUrl, target.guild?.id, settings.lang);
        if (row) payload.components = [row];
    }

    await target.send(payload);
    console.log(`✅ تم إرسال تنبيه ${prayer.ar} (${curTime}) في ${target.guild?.name || target.id}`);
}

async function sendDailySchedule({ client, channel, timings, sunrise, hijri, timezone, qibla, settings, dashboardUrl }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const isEn = settings.lang === 'en';
    const loc = formatLocationBadge(settings);
    const lines = PRAYER_ORDER.map((k) => {
        const info = PRAYERS[k];
        return `${info.emoji} **${isEn ? info.en : info.ar}** — \`${timings[k] || '--:--'}\``;
    });
    if (sunrise) {
        lines.splice(1, 0, `🌤️ **${isEn ? 'Sunrise' : 'الشروق'}** — \`${sunrise}\``);
    }

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${APP_NAME} • ${loc}` })
        .setTitle(isEn ? '📅 Daily Prayer Schedule' : '📅 جدول مواقيت الصلاة اليومي')
        .setDescription(
            [
                hijri ? `> **${isEn ? hijri.formattedEn : hijri.formattedAr}**\n` : '',
                lines.join('\n'),
                qibla ? `\n🧭 **${isEn ? 'Qibla' : 'القبلة'}:** ${qibla.degrees}° (${isEn ? qibla.dirEn : qibla.dirAr})` : '',
                timezone ? `🕒 \`${timezone}\` • *${isEn ? 'Auto-updated daily' : 'يتجدد تلقائياً كل يوم'}*` : '',
            ].filter(Boolean).join('\n')
        )
        .setColor(hexToInt(settings.embedColor, 0xE5BF52))
        .setFooter({ text: buildFooterText(settings.embedFooter || loc) })
        .setTimestamp();

    applyThumb(embed, settings, target.guild, dashboardUrl);
    const banner = resolveEmbedBannerUrl(settings, 'Fajr', dashboardUrl);
    if (banner) embed.setImage(banner);

    const payload = { embeds: [embed], allowedMentions: { parse: [] } };
    if (settings.showDashboardButton && dashboardUrl) {
        const row = makeDashboardRow(dashboardUrl, target.guild?.id, settings.lang);
        if (row) payload.components = [row];
    }

    await target.send(payload);
    console.log(`📅 تم إرسال الجدول اليومي في ${target.guild?.name || target.id}`);
}

async function sendPostPrayerAdhkar({ client, channel, prayerKey, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const prayer = PRAYERS[prayerKey] || PRAYERS.Fajr;
    const embed = new EmbedBuilder()
        .setAuthor({ name: APP_NAME })
        .setTitle(`${postPrayerAdhkar.title} (${prayer.ar})`)
        .setDescription(postPrayerAdhkar.items.join('\n\n'))
        .setColor(0x1F9D6B)
        .setFooter({ text: buildFooterText('تقبل الله منا ومنكم صالح الأعمال 🤲') })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`📿 تم إرسال أذكار ما بعد صلاة ${prayer.ar} في ${target.guild?.name || target.id}`);
}

async function sendMorningAdhkar({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const embed = new EmbedBuilder()
        .setAuthor({ name: APP_NAME })
        .setTitle(morningAdhkar.title)
        .setDescription(morningAdhkar.items.join('\n\n'))
        .setColor(0xF59E0B)
        .setFooter({ text: buildFooterText('حصن المسلم 🌿 أذكار الصباح') })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`🌅 تم إرسال أذكار الصباح في ${target.guild?.name || target.id}`);
}

async function sendEveningAdhkar({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const embed = new EmbedBuilder()
        .setAuthor({ name: APP_NAME })
        .setTitle(eveningAdhkar.title)
        .setDescription(eveningAdhkar.items.join('\n\n'))
        .setColor(0x8B5CF6)
        .setFooter({ text: buildFooterText('حصن المسلم 🌙 أذكار المساء') })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`🌇 تم إرسال أذكار المساء في ${target.guild?.name || target.id}`);
}

async function sendFridayKahf({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${APP_NAME} • جمعة مباركة` })
        .setTitle(fridayKahf.title)
        .setDescription(fridayKahf.items.join('\n\n'))
        .setColor(0xE5BF52)
        .setFooter({ text: buildFooterText('نور ما بين الجمعتين') })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`📖 تم إرسال تذكير سورة الكهف في ${target.guild?.name || target.id}`);
}

module.exports = {
    makeDashboardRow,
    resolveEmbedBannerUrl,
    formatLocationBadge,
    resolveChannel,
    sendPrePrayerReminder,
    sendPrayerNotification,
    sendDailySchedule,
    sendPostPrayerAdhkar,
    sendMorningAdhkar,
    sendEveningAdhkar,
    sendFridayKahf,
};
