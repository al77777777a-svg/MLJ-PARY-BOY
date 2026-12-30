// ─── Slash Commands & Text Shortcuts (per-server aware) ────
const {
    REST,
    Routes,
    SlashCommandBuilder,
    Events,
    MessageFlags,
    PermissionFlagsBits,
    EmbedBuilder,
    ChannelType,
} = require('discord.js');
const {
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
    METHODS,
    describeMention,
    getMethodLabel,
    buildFooterText,
    sanitizeSettings,
} = require('./options');
const {
    getPrayerData,
    formatHHMMInZone,
    getCurrentPrayer,
    getNextPrayerInfo,
} = require('./prayer');
const {
    sendPrePrayerReminder,
    sendPrayerNotification,
    sendPostPrayerAdhkar,
    sendMorningAdhkar,
    sendEveningAdhkar,
} = require('./messages');

function buildCommandDefinitions() {
    const methodChoices = METHODS.slice(0, 25).map((m) => ({
        name: m.label,
        value: m.id,
    }));

    return [
        new SlashCommandBuilder()
            .setName('prayertimes')
            .setDescription('🕌 عرض مواقيت الصلاة لليوم حسب إعدادات السيرفر'),
        new SlashCommandBuilder()
            .setName('nextprayer')
            .setDescription('⏳ عرض الصلاة القادمة مع العداد التنازلي'),
        new SlashCommandBuilder()
            .setName('testadhan')
            .setDescription('🔔 إرسال تنبيه تجريبي للأذان (للإدارة فقط)')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
        new SlashCommandBuilder()
            .setName('azkar')
            .setDescription('📿 قراءة أذكار ما بعد الصلاة'),
        new SlashCommandBuilder()
            .setName('sabah')
            .setDescription('🌅 قراءة أذكار الصباح'),
        new SlashCommandBuilder()
            .setName('masa')
            .setDescription('🌇 قراءة أذكار المساء'),
        new SlashCommandBuilder()
            .setName('settings')
            .setDescription('⚙️ عرض إعدادات بوت الصلاة الحالية لهذا السيرفر')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
        new SlashCommandBuilder()
            .setName('setup')
            .setDescription('🛠️ ضبط روم التنبيهات وخيارات بوت الصلاة لهذا السيرفر')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
            .addChannelOption((opt) =>
                opt
                    .setName('channel')
                    .setDescription('قناة تنبيهات الصلاة والأذكار')
                    .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
            )
            .addStringOption((opt) =>
                opt.setName('city').setDescription('اسم المدينة بالإنجليزية مثل: Abu Dhabi, Riyadh, London')
            )
            .addStringOption((opt) =>
                opt.setName('country').setDescription('رمز الدولة (حرفين) مثل: AE, SA, EG, GB')
            )
            .addStringOption((opt) =>
                opt
                    .setName('method')
                    .setDescription('طريقة حساب مواقيت الصلاة')
                    .addChoices(...methodChoices)
            )
            .addStringOption((opt) =>
                opt
                    .setName('mention')
                    .setDescription('من يتم منشنه عند الأذان')
                    .addChoices(
                        { name: 'بدون منشن', value: 'none' },
                        { name: '@everyone', value: 'everyone' },
                        { name: '@here', value: 'here' }
                    )
            )
            .addRoleOption((opt) =>
                opt.setName('mention_role').setDescription('أو اختر رتبة معينة للمنشن عند الأذان')
            )
            .addBooleanOption((opt) =>
                opt.setName('pre_reminder').setDescription('تفعيل التذكير قبل الأذان')
            )
            .addIntegerOption((opt) =>
                opt
                    .setName('pre_minutes')
                    .setDescription('كم دقيقة قبل الأذان (1 - 60)')
                    .setMinValue(1)
                    .setMaxValue(60)
            )
            .addBooleanOption((opt) =>
                opt.setName('adhan').setDescription('تفعيل تنبيه وقت الأذان')
            )
            .addBooleanOption((opt) =>
                opt.setName('adhan_audio').setDescription('إرفاق ملف صوت الأذان (adhan.mp3)')
            )
            .addBooleanOption((opt) =>
                opt.setName('after_prayer').setDescription('تفعيل أذكار ما بعد الصلاة')
            )
            .addIntegerOption((opt) =>
                opt
                    .setName('after_minutes')
                    .setDescription('كم دقيقة بعد الأذان (1 - 120)')
                    .setMinValue(1)
                    .setMaxValue(120)
            )
            .addBooleanOption((opt) =>
                opt.setName('morning').setDescription('تفعيل أذكار الصباح')
            )
            .addBooleanOption((opt) =>
                opt.setName('evening').setDescription('تفعيل أذكار المساء')
            )
            .addStringOption((opt) =>
                opt.setName('image_url').setDescription('رابط صورة/GIF مع الأذان (اكتب "none" للإزالة)')
            )
            .addBooleanOption((opt) =>
                opt.setName('copy_profile').setDescription('نسخ أيقونة وبانر السيرفر للبوت تلقائياً')
            )
            .addStringOption((opt) =>
                opt.setName('bot_nickname').setDescription('تغيير اسم البوت داخل هذا السيرفر (اكتب "reset" للافتراضي)')
            )
            .addStringOption((opt) =>
                opt.setName('embed_color').setDescription('لون إيمبد الأذان بصيغة Hex مثل #1b5e20')
            )
            .addStringOption((opt) =>
                opt.setName('embed_footer').setDescription('نص إضافي في أسفل رسالة الأذان')
            ),
    ].map((c) => c.toJSON());
}

async function registerCommands(token, clientId) {
    const rest = new REST().setToken(token);
    try {
        await rest.put(Routes.applicationCommands(clientId), {
            body: buildCommandDefinitions(),
        });
        console.log('✅ تم تسجيل الأوامر (Slash Commands)');
    } catch (err) {
        console.error('❌ خطأ في تسجيل الأوامر:', err.message);
    }
}

function isServerAdmin(memberPermissions) {
    if (!memberPermissions) return false;
    return (
        memberPermissions.has(PermissionFlagsBits.Administrator) ||
        memberPermissions.has(PermissionFlagsBits.ManageGuild)
    );
}

function buildSettingsEmbed(guild, settings, dashboardUrl) {
    const channelText = settings.channelId ? `<#${settings.channelId}>` : 'غير محددة (استخدم `/setup` أو لوحة التحكم)';
    const prayersText = (settings.prayers || [])
        .map((p) => `${PRAYERS[p]?.emoji || ''} ${PRAYERS[p]?.ar || p}`)
        .join(' • ') || 'لا توجد صلوات مفعّلة';

    const yesNo = (v) => (v ? '✅ مفعّل' : '⛔ متوقف');

    const embed = new EmbedBuilder()
        .setTitle(`⚙️ إعدادات بوت الصلاة — ${guild.name}`)
        .setColor(0x1B5E20)
        .addFields(
            { name: '📢 القناة', value: channelText, inline: true },
            { name: '📍 الموقع', value: `${settings.city}, ${settings.country}`, inline: true },
            { name: '🧭 طريقة الحساب', value: getMethodLabel(settings.method), inline: true },
            { name: '🔔 المنشن', value: describeMention(settings.mention), inline: true },
            { name: '🖼️ أيقونة وبانر السيرفر', value: yesNo(settings.copyProfile), inline: true },
            { name: '🎵 صوت الأذان', value: yesNo(settings.adhanAudio), inline: true },
            {
                name: '⏰ التنبيهات',
                value: [
                    `• قبل الأذان (${settings.preMinutes} د): ${yesNo(settings.preReminder)}`,
                    `• وقت الأذان: ${yesNo(settings.adhan)}`,
                    `• أذكار بعد الصلاة (${settings.afterMinutes} د): ${yesNo(settings.afterPrayer)}`,
                    `• أذكار الصباح: ${yesNo(settings.morning)}`,
                    `• أذكار المساء: ${yesNo(settings.evening)}`,
                ].join('\n'),
                inline: false,
            },
            { name: '🕌 الصلوات المفعّلة', value: prayersText, inline: false }
        )
        .setFooter({ text: CREDIT_TEXT })
        .setTimestamp();

    if (dashboardUrl) {
        embed.addFields({
            name: '🌐 لوحة التحكم عبر الويب',
            value: `[افتح لوحة تحكم هذا السيرفر](${dashboardUrl}/server/${guild.id})`,
            inline: false,
        });
    }

    return embed;
}

function setupCommands({ client, settingsStore, scheduler, profileManager, dashboardUrl }) {
    client.on(Events.InteractionCreate, async (interaction) => {
        if (!interaction.isChatInputCommand()) return;
        const guildId = interaction.guildId;
        const settings = guildId ? settingsStore.get(guildId) : settingsStore.get('default');

        // ── /prayertimes ──
        if (interaction.commandName === 'prayertimes') {
            await interaction.deferReply();
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const hhmm = formatHHMMInZone(timezone);

                let desc = `## 🕌 مواقيت الصلاة لليوم — ${settings.city}\n\n`;
                for (const p of PRAYER_ORDER) {
                    const info = PRAYERS[p];
                    const time = timings[p] || '--:--';
                    const done = time <= hhmm;
                    desc += `${done ? '✅' : '⬜'} ${info.emoji} **${info.ar}** — ${time}\n`;
                }
                desc += `\n📍 ${settings.city}, ${settings.country} • 🕒 \`${timezone}\``;

                const embed = new EmbedBuilder()
                    .setDescription(desc)
                    .setColor(0x1B5E20)
                    .setFooter({ text: buildFooterText(settings.embedFooter) })
                    .setTimestamp();

                return interaction.editReply({ embeds: [embed] });
            } catch (err) {
                return interaction.editReply(`❌ تعذر جلب مواقيت الصلاة: ${err.message}`);
            }
        }

        // ── /nextprayer ──
        if (interaction.commandName === 'nextprayer') {
            await interaction.deferReply();
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const next = getNextPrayerInfo(timings, timezone);

                const desc = [
                    `## ⏭️ الصلاة القادمة: صلاة ${next.info.ar} ${next.info.emoji}`,
                    '',
                    `⏳ **المتبقي:** باقي **${next.remainingText}** على صلاة **${next.info.ar}**`,
                    `⏰ **موعد الأذان:** **${next.time}** (<t:${next.unixSec}:R>)`,
                    '',
                    `📍 *${settings.city}, ${settings.country}* (\`${timezone}\`)`,
                ].join('\n');

                const embed = new EmbedBuilder()
                    .setDescription(desc)
                    .setColor(0x1B5E20)
                    .setFooter({ text: buildFooterText(settings.embedFooter) })
                    .setTimestamp();

                return interaction.editReply({ embeds: [embed] });
            } catch (err) {
                return interaction.editReply(`❌ تعذر جلب الصلاة القادمة: ${err.message}`);
            }
        }

        // ── /testadhan ──
        if (interaction.commandName === 'testadhan') {
            if (!isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({
                    content: '❌ هذا الأمر مخصص للإدارة فقط (Administrator / Manage Server).',
                    flags: MessageFlags.Ephemeral,
                });
            }

            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const testPrayer = getCurrentPrayer(timings, timezone);
                await sendPrayerNotification({
                    client,
                    channel: interaction.channel,
                    prayerKey: testPrayer,
                    timings,
                    settings,
                });
                return interaction.editReply(`✅ تم إرسال تنبيه تجريبي لصلاة ${PRAYERS[testPrayer].ar}!`);
            } catch (err) {
                return interaction.editReply(`❌ خطأ: ${err.message}`);
            }
        }

        // ── /azkar ──
        if (interaction.commandName === 'azkar') {
            await interaction.deferReply();
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const currentPrayer = getCurrentPrayer(timings, timezone);
                await sendPostPrayerAdhkar({
                    client,
                    channel: interaction.channel,
                    prayerKey: currentPrayer,
                    settings,
                });
                return interaction.editReply({ content: '📿' }).then(() => interaction.deleteReply().catch(() => {}));
            } catch (err) {
                return interaction.editReply(`❌ خطأ: ${err.message}`);
            }
        }

        // ── /sabah ──
        if (interaction.commandName === 'sabah') {
            try {
                await interaction.deferReply();
                await sendMorningAdhkar({ client, channel: interaction.channel, settings });
                return interaction.deleteReply().catch(() => {});
            } catch (err) {
                return interaction.editReply(`❌ خطأ: ${err.message}`);
            }
        }

        // ── /masa ──
        if (interaction.commandName === 'masa') {
            try {
                await interaction.deferReply();
                await sendEveningAdhkar({ client, channel: interaction.channel, settings });
                return interaction.deleteReply().catch(() => {});
            } catch (err) {
                return interaction.editReply(`❌ خطأ: ${err.message}`);
            }
        }

        // ── /settings ──
        if (interaction.commandName === 'settings') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({
                    content: '❌ هذا الأمر متاح داخل السيرفرات وللإدارة فقط.',
                    flags: MessageFlags.Ephemeral,
                });
            }
            const embed = buildSettingsEmbed(interaction.guild, settings, dashboardUrl);
            return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        }

        // ── /setup ──
        if (interaction.commandName === 'setup') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({
                    content: '❌ هذا الأمر متاح داخل السيرفرات وللإدارة فقط (Manage Server).',
                    flags: MessageFlags.Ephemeral,
                });
            }

            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const patch = {};
            const ch = interaction.options.getChannel('channel');
            if (ch) patch.channelId = ch.id;

            const city = interaction.options.getString('city');
            if (city !== null) patch.city = city;

            const country = interaction.options.getString('country');
            if (country !== null) patch.country = country;

            const method = interaction.options.getString('method');
            if (method !== null) patch.method = method;

            const mentionRole = interaction.options.getRole('mention_role');
            const mentionChoice = interaction.options.getString('mention');
            if (mentionRole) {
                patch.mention = mentionRole.id;
            } else if (mentionChoice !== null) {
                patch.mention = mentionChoice;
            }

            for (const [optName, fieldName] of [
                ['pre_reminder', 'preReminder'],
                ['adhan', 'adhan'],
                ['adhan_audio', 'adhanAudio'],
                ['after_prayer', 'afterPrayer'],
                ['morning', 'morning'],
                ['evening', 'evening'],
                ['copy_profile', 'copyProfile'],
            ]) {
                const v = interaction.options.getBoolean(optName);
                if (v !== null) patch[fieldName] = v;
            }

            const preMin = interaction.options.getInteger('pre_minutes');
            if (preMin !== null) patch.preMinutes = preMin;

            const afterMin = interaction.options.getInteger('after_minutes');
            if (afterMin !== null) patch.afterMinutes = afterMin;

            const img = interaction.options.getString('image_url');
            if (img !== null) patch.imageUrl = img.trim().toLowerCase() === 'none' ? '' : img.trim();

            const botNick = interaction.options.getString('bot_nickname');
            if (botNick !== null) patch.botNickname = botNick.trim().toLowerCase() === 'reset' ? '' : botNick.trim();

            const embedColor = interaction.options.getString('embed_color');
            if (embedColor !== null) patch.embedColor = embedColor.trim();

            const embedFooter = interaction.options.getString('embed_footer');
            if (embedFooter !== null) patch.embedFooter = embedFooter.trim();

            const prev = settingsStore.get(guildId);
            const { settings: next, errors } = sanitizeSettings(patch, prev, interaction.guild);

            if (errors.length) {
                return interaction.editReply(`❌ توجد أخطاء في الإعدادات:\n- ${errors.join('\n- ')}`);
            }

            // If location changed, verify it works with Aladhan before saving
            const locationChanged =
                next.city !== prev.city ||
                next.country !== prev.country ||
                next.method !== prev.method;

            if (locationChanged) {
                try {
                    await getPrayerData(next, { force: true });
                } catch (err) {
                    return interaction.editReply(`❌ تعذر التحقق من الموقع (${next.city}, ${next.country}): ${err.message}`);
                }
            }

            const saved = settingsStore.set(guildId, next);
            scheduler.resetGuildState(guildId);
            await scheduler.tickGuild(interaction.guild);

            const profileChanged =
                saved.copyProfile !== prev.copyProfile ||
                saved.avatarMode !== prev.avatarMode ||
                saved.bannerMode !== prev.bannerMode ||
                saved.botNickname !== prev.botNickname;
            if (profileChanged) {
                await profileManager.applyServerProfile(interaction.guild, { force: true });
            }

            const embed = buildSettingsEmbed(interaction.guild, saved, dashboardUrl);
            return interaction.editReply({
                content: '✅ تم حفظ إعدادات السيرفر بنجاح!',
                embeds: [embed],
            });
        }
    });

    // ─── Text shortcuts (preserved from original bot) ────────
    client.on(Events.MessageCreate, async (message) => {
        if (message.author.bot || !message.guild) return;

        const content = message.content.trim().toLowerCase();
        const settings = settingsStore.get(message.guild.id);

        if (content === 'test' || content === 'تست') {
            if (!isServerAdmin(message.member?.permissions)) return;
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const prayerKey = getCurrentPrayer(timings, timezone);
                await sendPrayerNotification({ client, channel: message.channel, prayerKey, timings, settings });
            } catch (err) {
                console.error('❌ خطأ أثناء التيست:', err.message);
            }
            return;
        }

        if (content === 'azkar' || content === 'اذكار' || content === 'أذكار') {
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const prayerKey = getCurrentPrayer(timings, timezone);
                await sendPostPrayerAdhkar({ client, channel: message.channel, prayerKey, settings });
            } catch (err) {
                console.error('❌ خطأ أثناء إرسال الأذكار:', err.message);
            }
            return;
        }

        if (content === 'sabah' || content === 'صباح') {
            try {
                await sendMorningAdhkar({ client, channel: message.channel, settings });
            } catch (err) {
                console.error('❌ خطأ أثناء إرسال أذكار الصباح:', err.message);
            }
            return;
        }

        if (content === 'masa' || content === 'مساء') {
            try {
                await sendEveningAdhkar({ client, channel: message.channel, settings });
            } catch (err) {
                console.error('❌ خطأ أثناء إرسال أذكار المساء:', err.message);
            }
            return;
        }

        if (content === 'تذكير' || content === 'pre') {
            if (!isServerAdmin(message.member?.permissions)) return;
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const next = getNextPrayerInfo(timings, timezone);
                await sendPrePrayerReminder({
                    client,
                    channel: message.channel,
                    prayerKey: next.key,
                    timings,
                    settings,
                });
            } catch (err) {
                console.error('❌ خطأ أثناء إرسال التذكير:', err.message);
            }
        }
    });
}

module.exports = {
    registerCommands,
    setupCommands,
    buildCommandDefinitions,
};
