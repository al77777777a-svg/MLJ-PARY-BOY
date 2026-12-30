// ─── Prayer notification & adhkar message senders ───────────
const path = require('path');
const fs = require('fs');
const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { postPrayerAdhkar, morningAdhkar, eveningAdhkar } = require('./adhkar');
const {
    PRAYERS,
    formatMention,
    isValidHttpUrl,
    hexToInt,
    applyTemplate,
    buildFooterText,
} = require('./options');
const { getNextPrayer } = require('./prayer');

const ADHAN_FILE = path.join(__dirname, 'adhan.mp3');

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

async function sendPrePrayerReminder({ client, channel, prayerKey, timings, settings }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const prayer = PRAYERS[prayerKey];
    const curTime = timings[prayerKey] || '--:--';
    const mins = settings.preMinutes || 10;

    const embed = new EmbedBuilder()
        .setTitle(`⏳ اقترب موعد صلاة ${prayer.ar} ${prayer.emoji}`)
        .setDescription(`باقي **${mins} دقيقة** على أذان **صلاة ${prayer.ar}** (${curTime} — ${settings.city})`)
        .setColor(0xE67E22)
        .setFooter({ text: buildFooterText(settings.embedFooter) })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`⏳ تم إرسال تذكير ما قبل أذان ${prayer.ar} في ${target.guild?.name || target.id}`);
}

async function sendPrayerNotification({ client, channel, prayerKey, timings, settings }) {
    const target = await resolveChannel(client, channel || settings.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const prayer = PRAYERS[prayerKey];
    const nextKey = getNextPrayer(prayerKey);
    const nextPrayer = PRAYERS[nextKey];
    const curTime = timings[prayerKey] || '--:--';
    const nxtTime = timings[nextKey] || '--:--';

    const vars = {
        prayer: prayer.ar,
        emoji: prayer.emoji,
        time: curTime,
        next: nextPrayer.ar,
        nextTime: nxtTime,
        city: settings.city,
        country: settings.country,
    };

    const files = [];
    if (settings.adhanAudio !== false && fs.existsSync(ADHAN_FILE)) {
        files.push(new AttachmentBuilder(ADHAN_FILE, { name: 'adhan.mp3' }));
    }

    const title = applyTemplate(
        settings.adhanTitle || 'حان الآن موعد صلاة {prayer} {emoji}',
        vars
    );

    const embed = new EmbedBuilder()
        .setTitle(title)
        .addFields(
            {
                name: `الصلاة القادمة (${nextPrayer.ar})`,
                value: `${nxtTime}`,
                inline: true,
            },
            {
                name: `الصلاة الحالية (${prayer.ar})`,
                value: `${curTime}`,
                inline: true,
            }
        )
        .setFooter({ text: buildFooterText(settings.embedFooter || `${settings.city}, ${settings.country}`) })
        .setColor(hexToInt(settings.embedColor, 0x5D4037))
        .setTimestamp();

    const customMsg = applyTemplate(settings.customMessage || '', vars).trim();
    if (customMsg) {
        embed.setDescription(customMsg);
    }

    // Thumbnail: server icon | custom URL | none
    const thumbMode = settings.thumbnailMode || 'server';
    if (thumbMode === 'server') {
        const serverIcon = target.guild?.iconURL({ size: 512 });
        if (serverIcon) embed.setThumbnail(serverIcon);
    } else if (thumbMode === 'custom' && settings.thumbnailUrl && isValidHttpUrl(settings.thumbnailUrl)) {
        embed.setThumbnail(settings.thumbnailUrl);
    }

    if (settings.imageUrl && isValidHttpUrl(settings.imageUrl)) {
        embed.setImage(settings.imageUrl);
    }

    const { content, allowedMentions } = formatMention(settings.mention);
    const payload = { embeds: [embed], files, allowedMentions };
    if (content) payload.content = content;

    await target.send(payload);
    console.log(`✅ تم إرسال تنبيه ${prayer.ar} (${curTime}) في ${target.guild?.name || target.id}`);
}

async function sendPostPrayerAdhkar({ client, channel, prayerKey, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const prayer = PRAYERS[prayerKey] || PRAYERS.Fajr;
    const embed = new EmbedBuilder()
        .setTitle(`📿 ${postPrayerAdhkar.title} (${prayer.ar})`)
        .setDescription(postPrayerAdhkar.items.join('\n\n'))
        .setColor(0x2E7D32)
        .setFooter({ text: buildFooterText('تقبل الله منا ومنكم صالح الأعمال 🤲') })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`📿 تم إرسال أذكار ما بعد صلاة ${prayer.ar} في ${target.guild?.name || target.id}`);
}

async function sendMorningAdhkar({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const embed = new EmbedBuilder()
        .setTitle(morningAdhkar.title)
        .setDescription(morningAdhkar.items.join('\n\n'))
        .setColor(0xF39C12)
        .setFooter({ text: buildFooterText('حصن المسلم 🌿 أذكار الصباح') })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`🌅 تم إرسال أذكار الصباح في ${target.guild?.name || target.id}`);
}

async function sendEveningAdhkar({ client, channel, settings }) {
    const target = await resolveChannel(client, channel || settings?.channelId);
    if (!target) throw new Error('لم يتم العثور على القناة');

    const embed = new EmbedBuilder()
        .setTitle(eveningAdhkar.title)
        .setDescription(eveningAdhkar.items.join('\n\n'))
        .setColor(0x8E44AD)
        .setFooter({ text: buildFooterText('حصن المسلم 🌙 أذكار المساء') })
        .setTimestamp();

    await target.send({ embeds: [embed], allowedMentions: { parse: [] } });
    console.log(`🌇 تم إرسال أذكار المساء في ${target.guild?.name || target.id}`);
}

module.exports = {
    resolveChannel,
    sendPrePrayerReminder,
    sendPrayerNotification,
    sendPostPrayerAdhkar,
    sendMorningAdhkar,
    sendEveningAdhkar,
};
