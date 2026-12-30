// ─── Concise, Luxury Prayer, Ramadan, Occasions & Adhkar Senders ───
const path = require('path');
const fs = require('fs');
const {
    EmbedBuilder,
    AttachmentBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require('discord.js');
const { postPrayerAdhkar, morningAdhkar, eveningAdhkar, fridayKahf } = require('./adhkar');
const { isRamadan } = require('./islamic-events');
const {
    APP_NAME,
    PRAYERS,
    PRAYER_ORDER,
    PRAYER_THEMES,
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
        return new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setStyle(ButtonStyle.Link)
                .setURL(targetUrl)
                .setLabel(lang === 'en' ? '⚙️ Settings' : '⚙️ تعديل البوت')
        );
    } catch {
        return null;
    }
}

function resolveEmbedBannerUrl(settings, prayerKey, dashboardUrl, hijri = null) {
    const mode = settings.embedBannerMode || (settings.imageUrl ? 'custom' : 'auto');
    if (mode === 'none') return null;
    if (mode === 'custom') {
        return settings.imageUrl && isValidHttpUrl(settings.imageUrl) ? settings.imageUrl : null;
    }
    const base = dashboardUrl && isValidHttpUrl(dashboardUrl) ? dashboardUrl.replace(/\/+$/, '') : '';
    if (!base) return null;

    const map = {
        twilight: 'banner-twilight.jpg',
        dawn: 'banner-dawn.jpg',
        day: 'banner-day.jpg',
        asr: 'banner-asr.jpg',
        maghrib: 'banner-maghrib.jpg',
        ramadan: 'banner-ramadan.jpg',
    };
    if (map[mode]) return `${base}/assets/${map[mode]}`;

    // 'auto': Ramadan overrides Maghrib/Isha with lanterns; each of the 5 prayers gets its OWN photo!
    if (settings.ramadanMode !== false && isRamadan(hijri) && (prayerKey === 'Maghrib' || prayerKey === 'Fajr')) {
        return `${base}/assets/banner-ramadan.jpg`;
    }
    const theme = PRAYER_THEMES[prayerKey] || PRAYER_THEMES.Isha;
    return `${base}/assets/${theme.banner}`;
}

function resolveEmbedColor(settings, prayerKey) {
    if (settings.autoPrayerTheme !== false && PRAYER_THEMES[prayerKey]) {
        return hexToInt(PRAYER_THEMES[prayerKey].color, 0xE5BF52);
    }
    return hexToInt(settings.embedColor, 0xE5BF52);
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
    const targetDateKey = timings[nextKey] <= hhmm ? shiftDateKey(dateKey, 1) : dateKey;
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
    const unix = timezone ? computeNextUnix(timings, prayerKey, timezone) : null;

    const embed = new EmbedBuilder()
        .setTitle(isEn ? `⏳ ${pName} in ${mins}m ${prayer.emoji}` : `⏳ ${pName} بعد ${mins} دقيقة ${prayer.emoji}`)
        .setDescription(
            isEn
                ? `\`${curTime}\`${unix ? ` • <t:${unix}:R>` : ''} — ${settings.city}`
                : `\`${curTime}\`${unix ? ` • <t:${unix}:R>` : ''} — ${getCityDisplay(settings.country, settings.city)}`
        )
        .setColor(resolveEmbedColor(settings, prayerKey))
        .setFooter({ text: buildFooterText(settings.embedFooter) });

    if (settings.showTimestamp !== false) embed.setTimestamp();
    const payload = { embeds: [embed], allowedMentions: { parse: [] } };
    if (settings.showDashboardButton && dashboardUrl) {
        const row = makeDashboardRow(dashboardUrl, target.guild?.id, settings.lang);
        if (row) payload.components = [row];
    }

    await target.send(payload);
}

async function sendPrayerNotification({
    client, channel, prayerKey, timings, sunrise, imsak, hijri, timezone, settings, dashboardUrl,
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
    const inRamadan = settings.ramadanMode !== false && isRamadan(hijri);
    const pTheme = PRAYER_THEMES[prayerKey] || PRAYER_THEMES.Isha;

    const vars = {
        prayer: pName, emoji: prayer.emoji, time: curTime,
        next: nName, nextTime: nxtTime, city: cityLabel, country: settings.country,
    };

    const files = [];
    if (settings.adhanAudio !== false && fs.existsSync(ADHAN_FILE)) {
        files.push(new AttachmentBuilder(ADHAN_FILE, { name: 'adhan.mp3' }));
    }

    const defaultTitle = inRamadan && prayerKey === 'Maghrib'
        ? (isEn ? '🌙 Iftar Time — Maghrib {emoji}' : '🌙 حان وقت الإفطار — المغرب')
        : (isEn ? '{prayer} Prayer {emoji}' : 'صلاة {prayer} {emoji}');
    const title = applyTemplate(settings.adhanTitle || defaultTitle, vars);
    const defaultQuote = inRamadan && prayerKey === 'Maghrib'
        ? 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ العُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ 🤲'
        : (isEn ? pTheme.quoteEn : pTheme.quoteAr);
    const customMsg = applyTemplate(settings.customMessage || '', vars).trim();

    const embed = new EmbedBuilder()
        .setColor(resolveEmbedColor(settings, prayerKey))
        .setFooter({ text: buildFooterText(settings.embedFooter || loc) });

    if (settings.showTimestamp !== false) embed.setTimestamp();

    const authorText = settings.embedAuthor && String(settings.embedAuthor).trim()
        ? applyTemplate(settings.embedAuthor, vars).slice(0, 100)
        : (inRamadan ? `🌙 رمضان ${hijri?.day || ''} • ${loc}` : loc);

    if (style === 'minimal') {
        embed
            .setTitle(title)
            .setDescription(
                [
                    customMsg ? `*${customMsg}*` : '',
                    `${prayer.emoji} **${pName}** \`${curTime}\`  ┆  ${nextPrayer.emoji} **${nName}** \`${nxtTime}\`${nextUnix ? ` (<t:${nextUnix}:R>)` : ''}`,
                    settings.showHijriDate !== false && hijri ? `📅 ${isEn ? hijri.formattedEn : hijri.formattedAr}` : '',
                ].filter(Boolean).join('\n')
            );
    } else if (style === 'detailed') {
        const lines = PRAYER_ORDER.map((k) => {
            const info = PRAYERS[k];
            const nm = isEn ? info.en : info.ar;
            const tm = timings[k] || '--:--';
            if (k === prayerKey) return `🔔 **${info.emoji} ${nm}** \`${tm}\``;
            return `${tm < curTime ? '✅' : '⬜'} ${info.emoji} ${nm} \`${tm}\``;
        });
        if (inRamadan && imsak) lines.unshift(`🌙 ${isEn ? 'Imsak' : 'الإمساك'} \`${imsak}\``);
        embed
            .setAuthor({ name: authorText })
            .setTitle(title)
            .setDescription(
                [
                    `> *${customMsg || defaultQuote}*`,
                    lines.join('\n'),
                    nextUnix ? `\n⏳ **${nName}:** <t:${nextUnix}:R>` : '',
                    settings.showHijriDate !== false && hijri ? `📅 ${isEn ? hijri.formattedEn : hijri.formattedAr}` : '',
                ].filter(Boolean).join('\n')
            );
    } else if (style === 'classic') {
        embed
            .setAuthor({ name: authorText })
            .setTitle(title)
            .addFields(
                { name: `${prayer.emoji} ${pName}`, value: `**\`${curTime}\`**`, inline: true },
                { name: `${nextPrayer.emoji} ${nName}`, value: `**\`${nxtTime}\`**${nextUnix ? `\n<t:${nextUnix}:R>` : ''}`, inline: true }
            );
        if (customMsg) embed.setDescription(`> ${customMsg}`);
        if (settings.showSunrise && sunrise) embed.addFields({ name: isEn ? 'Sunrise' : 'الشروق', value: `\`${sunrise}\``, inline: true });
    } else {
        // ── 'luxury' (Concise, sharp, unique theme per prayer!) ──
        embed
            .setAuthor({ name: authorText })
            .setTitle(`✦ ${title} ✦`)
            .setDescription(`> *${customMsg || defaultQuote}*`)
            .addFields(
                { name: `${prayer.emoji} ${isEn ? 'Now' : 'الآن'} • ${pName}`, value: `### \`${curTime}\``, inline: true },
                { name: `${nextPrayer.emoji} ${isEn ? 'Next' : 'القادمة'} • ${nName}`, value: `### \`${nxtTime}\`${nextUnix ? `\n<t:${nextUnix}:R>` : ''}`, inline: true }
            );
        if (inRamadan && imsak && prayerKey === 'Fajr') {
            embed.addFields({ name: '🌙 الإمساك', value: `\`${imsak}\``, inline: true });
        } else if (settings.showSunrise && sunrise) {
            embed.addFields({ name: isEn ? '🌤️ Sunrise' : '🌤️ الشروق', value: `\`${sunrise}\``, inline: true });
        }
        if (settings.showHijriDate !== false && hijri) {
            embed.addFields({ name: isEn ? '📅 Hijri' : '📅 الهجري', value: isEn ? hijri.formattedEn : hijri.formattedAr, inline: false });
        }
    }

    applyThumb(embed, settings, target.guild, dashboardUrl);
    if (style !== 'minimal') {
        const bannerUrl = resolveEmbedBannerUrl(settings, prayerKey, dashboardUrl, hijri);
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
}

async function sendSuhoorReminder({ client, channel, imsak, fajr, hijri, settings, dashboardUrl }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');
    const loc = formatLocationBadge(settings);
    const embed = new EmbedBuilder()
        .setAuthor({ name: `🌙 رمضان ${hijri?.day || ''} • ${loc}` })
        .setTitle('🥣 تذكير السحور والإمساك')
        .setDescription(`> «تَسَحَّرُوا فَإِنَّ فِي السَّحُورِ بَرَكَةً»\n\n🌙 **الإمساك:** \`${imsak}\`  ┆  🌅 **الفجر:** \`${fajr}\``)
        .setColor(0xE5BF52)
        .setFooter({ text: buildFooterText(loc) })
        .setTimestamp();
    if (dashboardUrl) embed.setImage(`${dashboardUrl.replace(/\/+$/, '')}/assets/banner-ramadan.jpg`);
    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
}

async function sendOccasionGreeting({ client, channel, occasion, hijri, settings, dashboardUrl }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');
    const loc = formatLocationBadge(settings);
    const embed = new EmbedBuilder()
        .setAuthor({ name: `${APP_NAME} • ${hijri?.formattedAr || loc}` })
        .setTitle(`${occasion.emoji} ${occasion.title}`)
        .setDescription(`> ${occasion.greeting}`)
        .setColor(0xE5BF52)
        .setFooter({ text: buildFooterText(loc) })
        .setTimestamp();
    if (dashboardUrl) embed.setImage(`${dashboardUrl.replace(/\/+$/, '')}/assets/banner-ramadan.jpg`);
    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
}

async function sendFastingReminder({ client, channel, title, desc, settings }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');
    const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(`> ${desc}`)
        .setColor(0x38BDF8)
        .setFooter({ text: buildFooterText(formatLocationBadge(settings)) })
        .setTimestamp();
    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
}

async function sendDailySchedule({ client, channel, timings, sunrise, imsak, hijri, timezone, qibla, settings, dashboardUrl }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const isEn = settings.lang === 'en';
    const loc = formatLocationBadge(settings);
    const inRamadan = settings.ramadanMode !== false && isRamadan(hijri);
    const lines = PRAYER_ORDER.map((k) => `${PRAYERS[k].emoji} **${isEn ? PRAYERS[k].en : PRAYERS[k].ar}** — \`${timings[k] || '--:--'}\``);
    if (sunrise) lines.splice(1, 0, `🌤️ **${isEn ? 'Sunrise' : 'الشروق'}** — \`${sunrise}\``);
    if (inRamadan && imsak) lines.unshift(`🌙 **${isEn ? 'Imsak' : 'الإمساك'}** — \`${imsak}\``);

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${APP_NAME} • ${loc}` })
        .setTitle(isEn ? '📅 Today\'s Schedule' : '📅 مواقيت اليوم')
        .setDescription([
            hijri ? `**${isEn ? hijri.formattedEn : hijri.formattedAr}**\n` : '',
            lines.join('\n'),
            qibla ? `\n🧭 \`${qibla.degrees}°\` (${isEn ? qibla.dirEn : qibla.dirAr}) • 🕒 \`${timezone}\`` : '',
        ].filter(Boolean).join('\n'))
        .setColor(0xE5BF52)
        .setFooter({ text: buildFooterText(settings.embedFooter || loc) })
        .setTimestamp();

    applyThumb(embed, settings, target.guild, dashboardUrl);
    const banner = resolveEmbedBannerUrl(settings, 'Fajr', dashboardUrl, hijri);
    if (banner) embed.setImage(banner);

    const payload = { embeds: [embed], allowedMentions: { parse: [] } };
    if (settings.showDashboardButton && dashboardUrl) {
        const row = makeDashboardRow(dashboardUrl, target.guild?.id, settings.lang);
        if (row) payload.components = [row];
    }
    await target.send(payload);
}

async function sendPostPrayerAdhkar({ client, channel, prayerKey, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');
    const prayer = PRAYERS[prayerKey] || PRAYERS.Fajr;
    const embed = new EmbedBuilder()
        .setTitle(`${postPrayerAdhkar.title} (${prayer.ar})`)
        .setDescription(postPrayerAdhkar.items.join('\n\n'))
        .setColor(0x1F9D6B)
        .setFooter({ text: buildFooterText('تقبّل الله 🤲') })
        .setTimestamp();
    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
}

async function sendMorningAdhkar({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');
    const embed = new EmbedBuilder()
        .setTitle(morningAdhkar.title)
        .setDescription(morningAdhkar.items.join('\n\n'))
        .setColor(0xF59E0B)
        .setFooter({ text: buildFooterText('حصن المسلم') })
        .setTimestamp();
    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
}

async function sendEveningAdhkar({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');
    const embed = new EmbedBuilder()
        .setTitle(eveningAdhkar.title)
        .setDescription(eveningAdhkar.items.join('\n\n'))
        .setColor(0x8B5CF6)
        .setFooter({ text: buildFooterText('حصن المسلم') })
        .setTimestamp();
    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
}

async function sendFridayKahf({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');
    const embed = new EmbedBuilder()
        .setTitle(fridayKahf.title)
        .setDescription(fridayKahf.items.join('\n\n'))
        .setColor(0xE5BF52)
        .setFooter({ text: buildFooterText('جمعة مباركة') })
        .setTimestamp();
    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
}

module.exports = {
    makeDashboardRow,
    resolveEmbedBannerUrl,
    resolveEmbedColor,
    formatLocationBadge,
    resolveChannel,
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
};
