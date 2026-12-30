// ─── Slash Commands, Autocomplete, Interactive /panel & Text ─
const {
    REST,
    Routes,
    SlashCommandBuilder,
    Events,
    MessageFlags,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder,
    ChannelSelectMenuBuilder,
    RoleSelectMenuBuilder,
    ChannelType,
} = require('discord.js');
const {
    APP_NAME,
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
    METHODS,
    describeMention,
    getMethodLabel,
    buildFooterText,
    sanitizeSettings,
} = require('./options');
const { COUNTRIES, getCountry, getCityDisplay } = require('./countries');
const { getRandomDua } = require('./adhkar');
const {
    getPrayerData,
    formatHHMMInZone,
    getCurrentPrayer,
    getNextPrayerInfo,
} = require('./prayer');
const {
    makeDashboardRow,
    formatLocationBadge,
    sendPrePrayerReminder,
    sendPrayerNotification,
    sendDailySchedule,
    sendPostPrayerAdhkar,
    sendMorningAdhkar,
    sendEveningAdhkar,
    sendFridayKahf,
} = require('./messages');

function buildInviteUrl(clientId, guildId) {
    if (!clientId) return '';
    const perms = (
        PermissionFlagsBits.ViewChannel |
        PermissionFlagsBits.SendMessages |
        PermissionFlagsBits.EmbedLinks |
        PermissionFlagsBits.AttachFiles |
        PermissionFlagsBits.MentionEveryone |
        PermissionFlagsBits.ChangeNickname
    ).toString();
    const extra = guildId ? `&guild_id=${encodeURIComponent(guildId)}` : '';
    return `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(clientId)}&scope=bot%20applications.commands&permissions=${perms}${extra}`;
}

function buildCommandDefinitions() {
    const methodChoices = METHODS.slice(0, 23).map((m) => ({
        name: m.label.slice(0, 100),
        value: m.id,
    }));

    return [
        new SlashCommandBuilder()
            .setName('panel')
            .setDescription('🎛️ لوحة تحكم تفاعلية كاملة داخل دسكورد (بدون فتح الموقع)')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
        new SlashCommandBuilder()
            .setName('info')
            .setDescription('ℹ️ معلومات البوت ورابط الموقع والدعوة'),
        new SlashCommandBuilder()
            .setName('dashboard')
            .setDescription('🌐 رابط لوحة التحكم عبر المتصفح لهذا السيرفر'),
        new SlashCommandBuilder()
            .setName('help')
            .setDescription('📖 قائمة أوامر البوت الكاملة'),
        new SlashCommandBuilder()
            .setName('prayertimes')
            .setDescription('🕌 مواقيت الصلاة اليوم + الشروق + التاريخ الهجري'),
        new SlashCommandBuilder()
            .setName('nextprayer')
            .setDescription('⏳ الصلاة القادمة مع العداد التنازلي'),
        new SlashCommandBuilder()
            .setName('qibla')
            .setDescription('🧭 اتجاه القبلة لمدينة هذا السيرفر'),
        new SlashCommandBuilder()
            .setName('hijri')
            .setDescription('📅 التاريخ الهجري والميلادي اليوم'),
        new SlashCommandBuilder()
            .setName('dua')
            .setDescription('🤲 دعاء مبارك من القرآن والسنة'),
        new SlashCommandBuilder()
            .setName('azkar')
            .setDescription('📿 أذكار ما بعد الصلاة'),
        new SlashCommandBuilder()
            .setName('sabah')
            .setDescription('🌅 أذكار الصباح'),
        new SlashCommandBuilder()
            .setName('masa')
            .setDescription('🌇 أذكار المساء'),
        new SlashCommandBuilder()
            .setName('kahf')
            .setDescription('📖 تذكير سورة الكهف ويوم الجمعة المبارك'),
        new SlashCommandBuilder()
            .setName('testadhan')
            .setDescription('🔔 إرسال تنبيه تجريبي للأذان (للإدارة فقط)')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
        new SlashCommandBuilder()
            .setName('settings')
            .setDescription('⚙️ عرض إعدادات بوت الصلاة الحالية لهذا السيرفر')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
        new SlashCommandBuilder()
            .setName('setup')
            .setDescription('🛠️ ضبط روم التنبيهات والدولة والإمارة/المدينة والخيارات')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
            .addChannelOption((opt) =>
                opt
                    .setName('channel')
                    .setDescription('قناة تنبيهات الصلاة والأذكار')
                    .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
            )
            .addStringOption((opt) =>
                opt
                    .setName('country')
                    .setDescription('الدولة — اكتب بالعربي أو الإنجليزي (مثل الإمارات / AE)')
                    .setAutocomplete(true)
            )
            .addStringOption((opt) =>
                opt
                    .setName('city')
                    .setDescription('الإمارة / المدينة — اكتب للبحث التلقائي (مثل الفجيرة / دبي / مكة)')
                    .setAutocomplete(true)
            )
            .addStringOption((opt) =>
                opt.setName('method').setDescription('طريقة حساب مواقيت الصلاة').addChoices(...methodChoices)
            )
            .addStringOption((opt) =>
                opt
                    .setName('school')
                    .setDescription('المذهب لحساب وقت العصر')
                    .addChoices(
                        { name: 'قياسي (شافعي / مالكي / حنبلي)', value: '0' },
                        { name: 'حنفي (Hanafi)', value: '1' }
                    )
            )
            .addStringOption((opt) =>
                opt
                    .setName('embed_style')
                    .setDescription('تصميم إيمبد الأذان')
                    .addChoices(
                        { name: '✨ فاخر (Luxury)', value: 'luxury' },
                        { name: '📅 مفصّل مع جدول اليوم (Detailed)', value: 'detailed' },
                        { name: '💎 أنيق مختصر (Minimal)', value: 'minimal' },
                        { name: '🕰️ كلاسيكي (Classic)', value: 'classic' }
                    )
            )
            .addStringOption((opt) =>
                opt
                    .setName('banner')
                    .setDescription('خلفية صورة إيمبد الأذان')
                    .addChoices(
                        { name: '🔄 تلقائي حسب وقت الصلاة (فجر/ظهر/ليل)', value: 'auto' },
                        { name: '🌙 مسجد الغسق الليلي', value: 'twilight' },
                        { name: '🌅 مسجد الفجر الذهبي', value: 'dawn' },
                        { name: '☀️ صحن المسجد النهاري', value: 'day' },
                        { name: '🚫 بدون صورة', value: 'none' }
                    )
            )
            .addStringOption((opt) =>
                opt
                    .setName('lang')
                    .setDescription('لغة تنبيهات البوت')
                    .addChoices(
                        { name: 'العربية', value: 'ar' },
                        { name: 'English', value: 'en' }
                    )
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
            .addBooleanOption((opt) => opt.setName('pre_reminder').setDescription('تفعيل التذكير قبل الأذان'))
            .addIntegerOption((opt) => opt.setName('pre_minutes').setDescription('دقائق قبل الأذان (1-60)').setMinValue(1).setMaxValue(60))
            .addBooleanOption((opt) => opt.setName('adhan').setDescription('تفعيل تنبيه وقت الأذان'))
            .addBooleanOption((opt) => opt.setName('adhan_audio').setDescription('إرفاق صوت الأذان (adhan.mp3)'))
            .addBooleanOption((opt) => opt.setName('after_prayer').setDescription('تفعيل أذكار ما بعد الصلاة'))
            .addIntegerOption((opt) => opt.setName('after_minutes').setDescription('دقائق بعد الأذان (1-120)').setMinValue(1).setMaxValue(120))
            .addBooleanOption((opt) => opt.setName('morning').setDescription('تفعيل أذكار الصباح'))
            .addBooleanOption((opt) => opt.setName('evening').setDescription('تفعيل أذكار المساء'))
            .addBooleanOption((opt) => opt.setName('friday_kahf').setDescription('تفعيل تذكير سورة الكهف يوم الجمعة'))
            .addBooleanOption((opt) => opt.setName('daily_schedule').setDescription('نشر جدول مواقيت اليوم تلقائياً'))
            .addBooleanOption((opt) => opt.setName('show_hijri').setDescription('إظهار التاريخ الهجري'))
            .addBooleanOption((opt) => opt.setName('show_sunrise').setDescription('إظهار وقت الشروق'))
            .addBooleanOption((opt) => opt.setName('show_dashboard_button').setDescription('إظهار زر لوحة التحكم أسفل الرسائل'))
            .addBooleanOption((opt) => opt.setName('copy_profile').setDescription('نسخ أيقونة وبانر السيرفر للبوت تلقائياً'))
            .addStringOption((opt) => opt.setName('bot_nickname').setDescription('اسم البوت داخل السيرفر (اكتب "reset" للافتراضي)'))
            .addStringOption((opt) => opt.setName('embed_color').setDescription('لون الإيمبد بصيغة Hex مثل #e5bf52'))
            .addStringOption((opt) => opt.setName('embed_footer').setDescription('نص إضافي في أسفل الإيمبد'))
            .addStringOption((opt) => opt.setName('image_url').setDescription('رابط صورة/GIF مخصصة (اكتب "none" للإزالة)')),
    ].map((c) => c.toJSON());
}

async function registerCommands(token, clientId) {
    const rest = new REST().setToken(token);
    try {
        await rest.put(Routes.applicationCommands(clientId), {
            body: buildCommandDefinitions(),
        });
        console.log('✅ تم تسجيل جميع الأوامر (Slash Commands + Autocomplete)');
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

function formatUptime(sec) {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (d > 0) return `${d}ي ${h}س ${m}د`;
    if (h > 0) return `${h}س ${m}د`;
    return `${m}د`;
}

function buildDashboardButtons(clientId, guildId, dashboardUrl) {
    const row = new ActionRowBuilder();
    if (dashboardUrl) {
        const base = dashboardUrl.replace(/\/+$/, '');
        if (guildId) {
            row.addComponents(
                new ButtonBuilder()
                    .setStyle(ButtonStyle.Link)
                    .setURL(`${base}/server/${guildId}`)
                    .setLabel('⚙️ تعديل هذا السيرفر')
            );
        }
        row.addComponents(
            new ButtonBuilder()
                .setStyle(ButtonStyle.Link)
                .setURL(base)
                .setLabel('🌐 الموقع الرسمي')
        );
    }
    const invite = buildInviteUrl(clientId);
    if (invite) {
        row.addComponents(
            new ButtonBuilder()
                .setStyle(ButtonStyle.Link)
                .setURL(invite)
                .setLabel('➕ إضافة لسيرفرك')
        );
    }
    return row.components.length ? [row] : [];
}

function buildInfoEmbed(client, guild, dashboardUrl) {
    const base = (dashboardUrl || '').replace(/\/+$/, '');
    const embed = new EmbedBuilder()
        .setAuthor({ name: `${APP_NAME} • ${CREDIT_TEXT}` })
        .setTitle(`🕌 ${APP_NAME} — بوت مواقيت الصلاة والأذكار`)
        .setDescription([
            '> بوت إسلامي فاخر ومتكامل يدعم **220+ دولة حول العالم** بجميع إماراتها ومدنها، مع تجديد تلقائي يومياً ولوحة تحكم داخل دسكورد وعلى الويب.',
            '',
            `🌐 **رابط الموقع:** ${base || 'غير محدد'}`,
            guild && base ? `⚙️ **إعدادات هذا السيرفر:** ${base}/server/${guild.id}` : '',
            '🎛️ **التحكم من دسكورد:** `/panel` أو `/setup`',
        ].filter(Boolean).join('\n'))
        .addFields(
            { name: '📊 السيرفرات', value: `**${client.guilds?.cache?.size ?? 0}**`, inline: true },
            { name: '🌍 الدول', value: `**${COUNTRIES.length}+**`, inline: true },
            { name: '🧭 طرق الحساب', value: `**${METHODS.length}**`, inline: true },
            { name: '⏱️ التشغيل', value: `\`${formatUptime(process.uptime())}\``, inline: true },
            { name: '📡 البنق', value: `\`${Math.max(0, Math.round(client.ws?.ping ?? 0))}ms\``, inline: true },
            { name: '👑 المطور', value: `**${CREDIT_TEXT}**`, inline: true }
        )
        .setColor(0xE5BF52)
        .setFooter({ text: `${APP_NAME} • ${CREDIT_TEXT}` })
        .setTimestamp();

    if (base) {
        embed.setThumbnail(`${base}/assets/logo.jpg`);
        embed.setImage(`${base}/assets/banner-twilight.jpg`);
    }
    return embed;
}

function buildDashboardEmbed(clientId, guild, dashboardUrl) {
    const base = (dashboardUrl || '').replace(/\/+$/, '');
    const lines = [
        `> تحكم بشكل كامل في **${APP_NAME}** من المتصفح أو من دسكورد مباشرة بالأمر \`/panel\`.`,
        '',
        '• 🌍 **220+ دولة** بجميع الإمارات والمناطق والمدن بالعربي والإنجليزي',
        '• 🎨 **4 تصاميم Embed فاخرة** + خلفيات مساجد تتغير تلقائياً حسب وقت الصلاة',
        '• 🤖 نسخ أيقونة وبانر السيرفر أو شعار البوت وتغيير الاسم والنبذة',
        '• 📅 جدول يومي تلقائي + أذكار + سورة الكهف يوم الجمعة + اتجاه القبلة',
    ];
    if (base) {
        lines.push('', `🔗 **رابط الموقع:** ${base}`);
        if (guild) lines.push(`⚙️ **لوحة هذا السيرفر:** ${base}/server/${guild.id}`);
    }

    const embed = new EmbedBuilder()
        .setAuthor({ name: CREDIT_TEXT })
        .setTitle(`🌐 لوحة تحكم ${APP_NAME}`)
        .setDescription(lines.join('\n'))
        .setColor(0xE5BF52)
        .setFooter({ text: CREDIT_TEXT })
        .setTimestamp();

    if (base) {
        embed.setThumbnail(`${base}/assets/logo.jpg`);
        embed.setImage(`${base}/assets/banner-twilight.jpg`);
    }
    return embed;
}

function buildSettingsEmbed(guild, settings, dashboardUrl) {
    const channelText = settings.channelId ? `<#${settings.channelId}>` : 'غير محددة (استخدم `/panel` أو `/setup`)';
    const prayersText = (settings.prayers || [])
        .map((p) => `${PRAYERS[p]?.emoji || ''} ${PRAYERS[p]?.ar || p}`)
        .join(' • ') || 'لا توجد صلوات مفعّلة';

    const yesNo = (v) => (v ? '✅' : '⛔');
    const schoolText = String(settings.school) === '1' ? 'حنفي' : 'قياسي';
    const loc = formatLocationBadge(settings);

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${APP_NAME} • ${guild.name}` })
        .setTitle(`⚙️ إعدادات ${guild.name}`)
        .setColor(0xE5BF52)
        .addFields(
            { name: '📢 القناة', value: channelText, inline: true },
            { name: '📍 المنطقة', value: loc, inline: true },
            { name: '🧭 الحساب', value: `${getMethodLabel(settings.method)} (${schoolText})`, inline: true },
            { name: '🔔 المنشن', value: describeMention(settings.mention), inline: true },
            { name: '🎨 نمط الإيمبد', value: `\`${settings.embedStyle || 'luxury'}\` / \`${settings.embedBannerMode || 'auto'}\``, inline: true },
            { name: '🌐 اللغة', value: settings.lang === 'en' ? 'English' : 'العربية', inline: true },
            {
                name: '⏰ التنبيهات والأذكار',
                value: [
                    `${yesNo(settings.preReminder)} قبل الأذان (${settings.preMinutes}د)  •  ${yesNo(settings.adhan)} الأذان  •  ${yesNo(settings.adhanAudio)} الصوت`,
                    `${yesNo(settings.afterPrayer)} أذكار بعد الصلاة (${settings.afterMinutes}د)  •  ${yesNo(settings.morning)} الصباح  •  ${yesNo(settings.evening)} المساء`,
                    `${yesNo(settings.fridayKahf)} سورة الكهف  •  ${yesNo(settings.dailySchedule)} الجدول اليومي (${settings.dailyScheduleTime || '00:05'})`,
                ].join('\n'),
                inline: false,
            },
            { name: '🕌 الصلوات المفعّلة', value: prayersText, inline: false }
        )
        .setFooter({ text: CREDIT_TEXT })
        .setTimestamp();

    if (dashboardUrl) {
        const base = dashboardUrl.replace(/\/+$/, '');
        embed.addFields({
            name: '🌐 الموقع',
            value: `[افتح لوحة تحكم ${guild.name}](${base}/server/${guild.id})`,
            inline: false,
        });
    }
    return embed;
}

// ─── Interactive /panel builder (zero website required!) ───
function buildControlPanelMessage(guild, settings, dashboardUrl) {
    const embed = buildSettingsEmbed(guild, settings, dashboardUrl);
    embed.setTitle(`🎛️ لوحة التحكم السريعة — ${guild.name}`);
    embed.setDescription('> عدّل كل إعدادات البوت مباشرة من القوائم والأزرار بالأسفل — بدون فتح المتصفح!');

    const rowChannel = new ActionRowBuilder().addComponents(
        new ChannelSelectMenuBuilder()
            .setCustomId('pb:channel')
            .setPlaceholder('📢 اختر قناة تنبيهات الصلاة والأذكار...')
            .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
    );

    const rowStyle = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId('pb:style')
            .setPlaceholder('🎨 اختر تصميم إيمبد الأذان...')
            .addOptions([
                { label: '✨ فاخر (Luxury)', value: 'luxury', default: settings.embedStyle === 'luxury' },
                { label: '📅 مفصّل بجدول اليوم (Detailed)', value: 'detailed', default: settings.embedStyle === 'detailed' },
                { label: '💎 أنيق مختصر (Minimal)', value: 'minimal', default: settings.embedStyle === 'minimal' },
                { label: '🕰️ كلاسيكي (Classic)', value: 'classic', default: settings.embedStyle === 'classic' },
            ])
    );

    const rowBanner = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId('pb:banner')
            .setPlaceholder('🖼️ اختر خلفية صورة إيمبد الأذان...')
            .addOptions([
                { label: '🔄 تلقائي حسب وقت الصلاة (فجر/نهار/ليل)', value: 'auto', default: (settings.embedBannerMode || 'auto') === 'auto' },
                { label: '🌙 مسجد الغسق الليلي', value: 'twilight', default: settings.embedBannerMode === 'twilight' },
                { label: '🌅 مسجد الفجر الذهبي', value: 'dawn', default: settings.embedBannerMode === 'dawn' },
                { label: '☀️ صحن المسجد النهاري', value: 'day', default: settings.embedBannerMode === 'day' },
                { label: '🚫 بدون صورة', value: 'none', default: settings.embedBannerMode === 'none' },
            ])
    );

    const rowToggles = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('pb:toggle:preReminder')
            .setStyle(settings.preReminder ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setLabel(`قبل الأذان: ${settings.preReminder ? 'ON' : 'OFF'}`),
        new ButtonBuilder()
            .setCustomId('pb:toggle:adhanAudio')
            .setStyle(settings.adhanAudio ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setLabel(`الصوت: ${settings.adhanAudio ? 'ON' : 'OFF'}`),
        new ButtonBuilder()
            .setCustomId('pb:toggle:fridayKahf')
            .setStyle(settings.fridayKahf !== false ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setLabel(`الكهف: ${settings.fridayKahf !== false ? 'ON' : 'OFF'}`),
        new ButtonBuilder()
            .setCustomId('pb:toggle:dailySchedule')
            .setStyle(settings.dailySchedule ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setLabel(`الجدول اليومي: ${settings.dailySchedule ? 'ON' : 'OFF'}`),
        new ButtonBuilder()
            .setCustomId('pb:toggle:copyProfile')
            .setStyle(settings.copyProfile ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setLabel(`أيقونة السيرفر: ${settings.copyProfile ? 'ON' : 'OFF'}`)
    );

    const rowActions = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('pb:action:test').setStyle(ButtonStyle.Primary).setLabel('🔔 تنبيه تجريبي'),
        new ButtonBuilder().setCustomId('pb:action:schedule').setStyle(ButtonStyle.Primary).setLabel('📅 إرسال جدول اليوم'),
        new ButtonBuilder().setCustomId('pb:action:sync').setStyle(ButtonStyle.Secondary).setLabel('🖼️ تحديث شكل البوت')
    );
    if (dashboardUrl) {
        rowActions.addComponents(
            new ButtonBuilder()
                .setStyle(ButtonStyle.Link)
                .setURL(`${dashboardUrl.replace(/\/+$/, '')}/server/${guild.id}`)
                .setLabel('🌐 فتح الموقع')
        );
    }

    return {
        embeds: [embed],
        components: [rowChannel, rowStyle, rowBanner, rowToggles, rowActions],
    };
}

function setupCommands({ client, settingsStore, scheduler, profileManager, getDashboardUrl = () => '' }) {
    client.on(Events.InteractionCreate, async (interaction) => {
        // ── Autocomplete for /setup country & city ──
        if (interaction.isAutocomplete()) {
            const focused = interaction.options.getFocused(true);
            const q = String(focused.value || '').trim().toLowerCase();

            if (focused.name === 'country') {
                const matches = COUNTRIES
                    .filter((c) => !q || c.ar.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
                    .slice(0, 25)
                    .map((c) => ({ name: `${c.flag} ${c.ar} (${c.en})`.slice(0, 100), value: c.code }));
                return interaction.respond(matches).catch(() => {});
            }

            if (focused.name === 'city') {
                const selectedCountry = interaction.options.getString('country') || settingsStore.get(interaction.guildId)?.country || 'AE';
                const cObj = getCountry(selectedCountry) || getCountry('AE');
                let choices = (cObj?.cities || []).filter(
                    (ct) => !q || ct.ar.toLowerCase().includes(q) || ct.en.toLowerCase().includes(q)
                );
                if (!choices.length && q) {
                    choices = [{ en: focused.value.trim(), ar: focused.value.trim() }];
                }
                return interaction.respond(
                    choices.slice(0, 25).map((ct) => ({ name: `${cObj?.flag || '📍'} ${ct.ar} (${ct.en})`.slice(0, 100), value: ct.en }))
                ).catch(() => {});
            }
            return;
        }

        // ── Interactive /panel Components ──
        if (interaction.isChannelSelectMenu() || interaction.isStringSelectMenu() || interaction.isButton()) {
            if (!interaction.customId?.startsWith('pb:')) return;
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({
                    content: '❌ هذا التحكم مخصص لإدارة السيرفر فقط (Administrator / Manage Server).',
                    flags: MessageFlags.Ephemeral,
                });
            }
            const guildId = interaction.guildId;
            const prev = settingsStore.get(guildId);
            const dashboardUrl = getDashboardUrl();

            if (interaction.customId === 'pb:channel') {
                const channelId = interaction.values[0];
                const next = settingsStore.set(guildId, { ...prev, channelId });
                scheduler.resetGuildState(guildId);
                await scheduler.tickGuild(interaction.guild);
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl));
            }
            if (interaction.customId === 'pb:style') {
                const embedStyle = interaction.values[0];
                const next = settingsStore.set(guildId, { ...prev, embedStyle });
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl));
            }
            if (interaction.customId === 'pb:banner') {
                const embedBannerMode = interaction.values[0];
                const next = settingsStore.set(guildId, { ...prev, embedBannerMode });
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl));
            }
            if (interaction.customId.startsWith('pb:toggle:')) {
                const field = interaction.customId.split(':')[2];
                const patch = {};
                if (field === 'copyProfile') {
                    const flag = !prev.copyProfile;
                    patch.copyProfile = flag;
                    patch.avatarMode = flag ? 'server' : 'logo';
                    patch.bannerMode = flag ? 'server' : 'logo';
                } else {
                    patch[field] = !prev[field];
                }
                const next = settingsStore.set(guildId, { ...prev, ...patch });
                scheduler.resetGuildState(guildId);
                await scheduler.tickGuild(interaction.guild);
                if (field === 'copyProfile') {
                    profileManager.applyServerProfile(interaction.guild, { force: true }).catch(() => {});
                }
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl));
            }
            if (interaction.customId === 'pb:action:test') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                try {
                    const { timings, sunrise, hijri, timezone } = await getPrayerData(prev);
                    const p = getCurrentPrayer(timings, timezone);
                    await sendPrayerNotification({
                        client,
                        channel: prev.channelId || interaction.channel,
                        prayerKey: p,
                        timings,
                        sunrise,
                        hijri,
                        timezone,
                        settings: prev,
                        dashboardUrl,
                    });
                    return interaction.editReply(`✅ تم إرسال التنبيه التجريبي لصلاة ${PRAYERS[p].ar}!`);
                } catch (err) {
                    return interaction.editReply(`❌ خطأ: ${err.message}`);
                }
            }
            if (interaction.customId === 'pb:action:schedule') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                try {
                    const { timings, sunrise, hijri, timezone, qibla } = await getPrayerData(prev);
                    await sendDailySchedule({
                        client,
                        channel: prev.channelId || interaction.channel,
                        timings,
                        sunrise,
                        hijri,
                        timezone,
                        qibla,
                        settings: prev,
                        dashboardUrl,
                    });
                    return interaction.editReply('✅ تم إرسال جدول مواقيت اليوم!');
                } catch (err) {
                    return interaction.editReply(`❌ خطأ: ${err.message}`);
                }
            }
            if (interaction.customId === 'pb:action:sync') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                const res = await profileManager.applyServerProfile(interaction.guild, { force: true });
                return interaction.editReply(res.error ? `❌ ${res.error}` : '🖼️ تم تحديث أيقونة وبانر واسم البوت في هذا السيرفر!');
            }
            return;
        }

        if (!interaction.isChatInputCommand()) return;
        const guildId = interaction.guildId;
        const settings = guildId ? settingsStore.get(guildId) : settingsStore.get('default');
        const dashboardUrl = getDashboardUrl();

        // ── /panel ──
        if (interaction.commandName === 'panel') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({
                    content: '❌ هذا الأمر متاح داخل السيرفرات وللإدارة فقط.',
                    flags: MessageFlags.Ephemeral,
                });
            }
            return interaction.reply({
                ...buildControlPanelMessage(interaction.guild, settings, dashboardUrl),
                flags: MessageFlags.Ephemeral,
            });
        }

        // ── /info ──
        if (interaction.commandName === 'info') {
            const embed = buildInfoEmbed(client, interaction.guild, dashboardUrl);
            const components = buildDashboardButtons(client.user?.id, interaction.guild?.id, dashboardUrl);
            return interaction.reply({ embeds: [embed], components });
        }

        // ── /dashboard ──
        if (interaction.commandName === 'dashboard') {
            const embed = buildDashboardEmbed(client.user?.id, interaction.guild, dashboardUrl);
            const components = buildDashboardButtons(client.user?.id, interaction.guild?.id, dashboardUrl);
            return interaction.reply({ embeds: [embed], components });
        }

        // ── /help ──
        if (interaction.commandName === 'help') {
            const embed = new EmbedBuilder()
                .setAuthor({ name: `${APP_NAME} • ${CREDIT_TEXT}` })
                .setTitle(`📖 دليل أوامر ${APP_NAME}`)
                .setColor(0xE5BF52)
                .setDescription([
                    '### 🕌 للجميع',
                    '• `/prayertimes` — مواقيت اليوم + الشروق + التاريخ الهجري',
                    '• `/nextprayer` — الصلاة القادمة مع العداد التنازلي',
                    '• `/qibla` — اتجاه القبلة لمدينة السيرفر',
                    '• `/hijri` — التاريخ الهجري والميلادي اليوم',
                    '• `/dua` — دعاء مبارك عشوائي',
                    '• `/azkar` • `/sabah` • `/masa` • `/kahf` — الأذكار وسورة الكهف',
                    '• `/info` • `/dashboard` — معلومات البوت ورابط الموقع',
                    '',
                    '### 🎛️ للإدارة (Administrator / Manage Server)',
                    '• `/panel` — لوحة تحكم تفاعلية كاملة داخل دسكورد (أزرار وقوائم)',
                    '• `/setup` — اختيار القناة والدولة والإمارة/المدينة (بحث تلقائي)',
                    '• `/settings` — عرض الإعدادات الحالية',
                    '• `/testadhan` — إرسال تنبيه تجريبي للأذان',
                ].join('\n'))
                .setFooter({ text: CREDIT_TEXT })
                .setTimestamp();

            if (dashboardUrl) {
                embed.setThumbnail(`${dashboardUrl.replace(/\/+$/, '')}/assets/logo.jpg`);
            }
            const components = buildDashboardButtons(client.user?.id, interaction.guild?.id, dashboardUrl);
            return interaction.reply({ embeds: [embed], components });
        }

        // ── /prayertimes ──
        if (interaction.commandName === 'prayertimes') {
            await interaction.deferReply();
            try {
                const { timings, sunrise, hijri, timezone, qibla } = await getPrayerData(settings);
                const hhmm = formatHHMMInZone(timezone);
                const isEn = settings.lang === 'en';
                const loc = formatLocationBadge(settings);

                let desc = hijri ? `> 📅 **${isEn ? hijri.formattedEn : hijri.formattedAr}**\n\n` : '';
                for (const p of PRAYER_ORDER) {
                    const info = PRAYERS[p];
                    const time = timings[p] || '--:--';
                    const done = time <= hhmm;
                    desc += `${done ? '✅' : '⬜'} ${info.emoji} **${isEn ? info.en : info.ar}** — \`${time}\`\n`;
                }
                if (sunrise) desc += `\n🌤️ **${isEn ? 'Sunrise' : 'الشروق'}:** \`${sunrise}\``;
                if (qibla) desc += `  •  🧭 **${isEn ? 'Qibla' : 'القبلة'}:** \`${qibla.degrees}°\` (${isEn ? qibla.dirEn : qibla.dirAr})`;
                desc += `\n🕒 \`${timezone}\` • *${isEn ? 'Auto-refreshes daily' : 'يتجدد تلقائياً يومياً'}*`;

                const embed = new EmbedBuilder()
                    .setAuthor({ name: `${APP_NAME} • ${loc}` })
                    .setTitle(isEn ? '🕌 Today\'s Prayer Times' : '🕌 مواقيت الصلاة لليوم')
                    .setDescription(desc)
                    .setColor(0xE5BF52)
                    .setFooter({ text: buildFooterText(settings.embedFooter || loc) })
                    .setTimestamp();

                if (dashboardUrl) {
                    embed.setThumbnail(`${dashboardUrl.replace(/\/+$/, '')}/assets/logo.jpg`);
                }
                const payload = { embeds: [embed] };
                if (settings.showDashboardButton && dashboardUrl) {
                    const row = makeDashboardRow(dashboardUrl, guildId, settings.lang);
                    if (row) payload.components = [row];
                }
                return interaction.editReply(payload);
            } catch (err) {
                return interaction.editReply(`❌ تعذر جلب مواقيت الصلاة: ${err.message}`);
            }
        }

        // ── /nextprayer ──
        if (interaction.commandName === 'nextprayer') {
            await interaction.deferReply();
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const next = getNextPrayerInfo(timings, timezone, new Date(), settings.lang);
                const isEn = settings.lang === 'en';
                const pName = isEn ? next.info.en : next.info.ar;
                const loc = formatLocationBadge(settings);

                const embed = new EmbedBuilder()
                    .setAuthor({ name: `${APP_NAME} • ${loc}` })
                    .setTitle(isEn ? `⏭️ Next Prayer: ${pName} ${next.info.emoji}` : `⏭️ الصلاة القادمة: صلاة ${pName} ${next.info.emoji}`)
                    .setDescription([
                        `⏳ **${isEn ? 'Remaining' : 'المتبقي'}:** ${next.remainingText}`,
                        `⏰ **${isEn ? 'Adhan Time' : 'موعد الأذان'}:** \`${next.time}\` (<t:${next.unixSec}:R>)`,
                    ].join('\n'))
                    .setColor(0xE5BF52)
                    .setFooter({ text: buildFooterText(settings.embedFooter || loc) })
                    .setTimestamp();

                return interaction.editReply({ embeds: [embed] });
            } catch (err) {
                return interaction.editReply(`❌ تعذر جلب الصلاة القادمة: ${err.message}`);
            }
        }

        // ── /qibla ──
        if (interaction.commandName === 'qibla') {
            await interaction.deferReply();
            try {
                const { qibla } = await getPrayerData(settings);
                const loc = formatLocationBadge(settings);
                if (!qibla) return interaction.editReply('❌ تعذر حساب اتجاه القبلة لهذا الموقع.');
                const embed = new EmbedBuilder()
                    .setAuthor({ name: `${APP_NAME} • ${loc}` })
                    .setTitle('🧭 اتجاه القبلة المشرفة')
                    .setDescription(`> الاتجاه من **${getCityDisplay(settings.country, settings.city)}** نحو الكعبة المشرفة:\n\n### **${qibla.degrees}°** — ${qibla.dirAr} (${qibla.dirEn})`)
                    .setColor(0x1F9D6B)
                    .setFooter({ text: buildFooterText(loc) })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] });
            } catch (err) {
                return interaction.editReply(`❌ خطأ: ${err.message}`);
            }
        }

        // ── /hijri ──
        if (interaction.commandName === 'hijri') {
            await interaction.deferReply();
            try {
                const { hijri, timezone } = await getPrayerData(settings);
                const loc = formatLocationBadge(settings);
                const greg = new Intl.DateTimeFormat('ar-AE', { timeZone: timezone, dateStyle: 'full' }).format(new Date());
                const embed = new EmbedBuilder()
                    .setAuthor({ name: `${APP_NAME} • ${loc}` })
                    .setTitle('📅 التاريخ اليوم')
                    .addFields(
                        { name: '🌙 الهجري', value: hijri ? `**${hijri.formattedAr}**\n*${hijri.formattedEn}*` : '—', inline: true },
                        { name: '☀️ الميلادي', value: `**${greg}**`, inline: true }
                    )
                    .setColor(0xE5BF52)
                    .setFooter({ text: CREDIT_TEXT })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] });
            } catch (err) {
                return interaction.editReply(`❌ خطأ: ${err.message}`);
            }
        }

        // ── /dua ──
        if (interaction.commandName === 'dua') {
            const embed = new EmbedBuilder()
                .setAuthor({ name: `${APP_NAME} • دعاء مبارك` })
                .setDescription(`### 🤲 ${getRandomDua()}`)
                .setColor(0x1F9D6B)
                .setFooter({ text: buildFooterText('آمين يا رب العالمين') })
                .setTimestamp();
            return interaction.reply({ embeds: [embed] });
        }

        // ── /testadhan ──
        if (interaction.commandName === 'testadhan') {
            if (!isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({
                    content: '❌ هذا الأمر مخصص للإدارة فقط.',
                    flags: MessageFlags.Ephemeral,
                });
            }
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            try {
                const { timings, sunrise, hijri, timezone } = await getPrayerData(settings);
                const testPrayer = getCurrentPrayer(timings, timezone);
                await sendPrayerNotification({
                    client,
                    channel: interaction.channel,
                    prayerKey: testPrayer,
                    timings,
                    sunrise,
                    hijri,
                    timezone,
                    settings,
                    dashboardUrl,
                });
                return interaction.editReply(`✅ تم إرسال تنبيه تجريبي لصلاة ${PRAYERS[testPrayer].ar}!`);
            } catch (err) {
                return interaction.editReply(`❌ خطأ: ${err.message}`);
            }
        }

        // ── /azkar, /sabah, /masa, /kahf ──
        if (interaction.commandName === 'azkar') {
            await interaction.deferReply();
            try {
                const { timings, timezone } = await getPrayerData(settings);
                await sendPostPrayerAdhkar({ client, channel: interaction.channel, prayerKey: getCurrentPrayer(timings, timezone), settings });
                return interaction.deleteReply().catch(() => {});
            } catch (err) { return interaction.editReply(`❌ خطأ: ${err.message}`); }
        }
        if (interaction.commandName === 'sabah') {
            await interaction.deferReply();
            try {
                await sendMorningAdhkar({ client, channel: interaction.channel, settings });
                return interaction.deleteReply().catch(() => {});
            } catch (err) { return interaction.editReply(`❌ خطأ: ${err.message}`); }
        }
        if (interaction.commandName === 'masa') {
            await interaction.deferReply();
            try {
                await sendEveningAdhkar({ client, channel: interaction.channel, settings });
                return interaction.deleteReply().catch(() => {});
            } catch (err) { return interaction.editReply(`❌ خطأ: ${err.message}`); }
        }
        if (interaction.commandName === 'kahf') {
            await interaction.deferReply();
            try {
                await sendFridayKahf({ client, channel: interaction.channel, settings });
                return interaction.deleteReply().catch(() => {});
            } catch (err) { return interaction.editReply(`❌ خطأ: ${err.message}`); }
        }

        // ── /settings ──
        if (interaction.commandName === 'settings') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            }
            const embed = buildSettingsEmbed(interaction.guild, settings, dashboardUrl);
            const components = buildDashboardButtons(client.user?.id, interaction.guild.id, dashboardUrl);
            return interaction.reply({ embeds: [embed], components, flags: MessageFlags.Ephemeral });
        }

        // ── /setup ──
        if (interaction.commandName === 'setup') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            }
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const patch = {};
            const ch = interaction.options.getChannel('channel');
            if (ch) patch.channelId = ch.id;

            for (const [optName, fieldName] of [
                ['country', 'country'],
                ['city', 'city'],
                ['method', 'method'],
                ['school', 'school'],
                ['embed_style', 'embedStyle'],
                ['banner', 'embedBannerMode'],
                ['lang', 'lang'],
            ]) {
                const v = interaction.options.getString(optName);
                if (v !== null) patch[fieldName] = v;
            }

            // Auto-fill recommended method/city if only country was chosen
            if (patch.country && !patch.city) {
                const cObj = getCountry(patch.country);
                if (cObj) {
                    patch.city = cObj.city;
                    if (!patch.method) patch.method = cObj.method;
                }
            }

            const mentionRole = interaction.options.getRole('mention_role');
            const mentionChoice = interaction.options.getString('mention');
            if (mentionRole) patch.mention = mentionRole.id;
            else if (mentionChoice !== null) patch.mention = mentionChoice;

            for (const [optName, fieldName] of [
                ['pre_reminder', 'preReminder'],
                ['adhan', 'adhan'],
                ['adhan_audio', 'adhanAudio'],
                ['after_prayer', 'afterPrayer'],
                ['morning', 'morning'],
                ['evening', 'evening'],
                ['friday_kahf', 'fridayKahf'],
                ['daily_schedule', 'dailySchedule'],
                ['show_hijri', 'showHijriDate'],
                ['show_sunrise', 'showSunrise'],
                ['show_dashboard_button', 'showDashboardButton'],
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
            if (img !== null) {
                patch.imageUrl = img.trim().toLowerCase() === 'none' ? '' : img.trim();
                if (patch.imageUrl) patch.embedBannerMode = 'custom';
            }
            const botNick = interaction.options.getString('bot_nickname');
            if (botNick !== null) patch.botNickname = botNick.trim().toLowerCase() === 'reset' ? '' : botNick.trim();
            const embedColor = interaction.options.getString('embed_color');
            if (embedColor !== null) patch.embedColor = embedColor.trim();
            const embedFooter = interaction.options.getString('embed_footer');
            if (embedFooter !== null) patch.embedFooter = embedFooter.trim();

            const prev = settingsStore.get(guildId);
            const { settings: next, errors } = sanitizeSettings(patch, prev, interaction.guild);
            if (errors.length) {
                return interaction.editReply(`❌ توجد أخطاء:\n- ${errors.join('\n- ')}`);
            }

            const locationChanged =
                next.city !== prev.city ||
                next.country !== prev.country ||
                next.method !== prev.method ||
                next.school !== prev.school;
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

            if (saved.copyProfile !== prev.copyProfile || saved.botNickname !== prev.botNickname) {
                await profileManager.applyServerProfile(interaction.guild, { force: true });
            }

            return interaction.editReply({
                content: '✅ تم حفظ إعدادات السيرفر بنجاح!',
                embeds: [buildSettingsEmbed(interaction.guild, saved, dashboardUrl)],
                components: buildDashboardButtons(client.user?.id, interaction.guild.id, dashboardUrl),
            });
        }
    });

    // ─── Text shortcuts ──────────────────────────────────────
    client.on(Events.MessageCreate, async (message) => {
        if (message.author.bot || !message.guild) return;

        const content = message.content.trim().toLowerCase();
        const settings = settingsStore.get(message.guild.id);
        const dashboardUrl = getDashboardUrl();

        if (content === 'info' || content === 'معلومات' || content === 'dashboard' || content === 'لوحة' || content === 'لوحه') {
            const embed = buildInfoEmbed(client, message.guild, dashboardUrl);
            const components = buildDashboardButtons(client.user?.id, message.guild.id, dashboardUrl);
            message.channel.send({ embeds: [embed], components }).catch(() => {});
            return;
        }
        if (content === 'test' || content === 'تست') {
            if (!isServerAdmin(message.member?.permissions)) return;
            try {
                const { timings, sunrise, hijri, timezone } = await getPrayerData(settings);
                await sendPrayerNotification({
                    client, channel: message.channel, prayerKey: getCurrentPrayer(timings, timezone),
                    timings, sunrise, hijri, timezone, settings, dashboardUrl,
                });
            } catch (err) { console.error('❌ خطأ أثناء التيست:', err.message); }
            return;
        }
        if (content === 'azkar' || content === 'اذكار' || content === 'أذكار') {
            try {
                const { timings, timezone } = await getPrayerData(settings);
                await sendPostPrayerAdhkar({ client, channel: message.channel, prayerKey: getCurrentPrayer(timings, timezone), settings });
            } catch (err) { console.error('❌ خطأ أثناء الأذكار:', err.message); }
            return;
        }
        if (content === 'sabah' || content === 'صباح') {
            sendMorningAdhkar({ client, channel: message.channel, settings }).catch(() => {});
            return;
        }
        if (content === 'masa' || content === 'مساء') {
            sendEveningAdhkar({ client, channel: message.channel, settings }).catch(() => {});
            return;
        }
        if (content === 'kahf' || content === 'كهف' || content === 'الكهف') {
            sendFridayKahf({ client, channel: message.channel, settings }).catch(() => {});
            return;
        }
        if (content === 'تذكير' || content === 'pre') {
            if (!isServerAdmin(message.member?.permissions)) return;
            try {
                const { timings, timezone } = await getPrayerData(settings);
                const next = getNextPrayerInfo(timings, timezone, new Date(), settings.lang);
                await sendPrePrayerReminder({ client, channel: message.channel, prayerKey: next.key, timings, timezone, settings, dashboardUrl });
            } catch (err) { console.error('❌ خطأ أثناء التذكير:', err.message); }
        }
    });
}

module.exports = {
    registerCommands,
    setupCommands,
    buildCommandDefinitions,
    buildDashboardEmbed,
    buildInfoEmbed,
    buildDashboardButtons,
    buildControlPanelMessage,
    buildInviteUrl,
};
