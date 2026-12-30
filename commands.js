// ─── Slash Commands, Autocomplete, /panel, /tasbih, /ramadan, /voiceadhan ─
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
    isRamadan,
    daysUntilHijriDate,
    getUpcomingOccasions,
    getRandomAyah,
    getRandomHadith,
} = require('./islamic-events');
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
        PermissionFlagsBits.ChangeNickname |
        PermissionFlagsBits.Connect |
        PermissionFlagsBits.Speak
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
        new SlashCommandBuilder().setName('panel').setDescription('🎛️ لوحة تحكم سريعة داخل دسكورد').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
        new SlashCommandBuilder().setName('info').setDescription('ℹ️ معلومات البوت ورابط الموقع'),
        new SlashCommandBuilder().setName('dashboard').setDescription('🌐 رابط لوحة التحكم'),
        new SlashCommandBuilder().setName('help').setDescription('📖 كل الأوامر باختصار'),
        new SlashCommandBuilder().setName('prayertimes').setDescription('🕌 مواقيت اليوم + الشروق + الهجري'),
        new SlashCommandBuilder().setName('nextprayer').setDescription('⏳ الصلاة القادمة والعداد التنازلي'),
        new SlashCommandBuilder().setName('imsak').setDescription('🌙 وقت الإمساك والفجر والشروق والإفطار'),
        new SlashCommandBuilder().setName('ramadan').setDescription('🌙 وضع رمضان والعد التنازلي للشهر الفضيل'),
        new SlashCommandBuilder().setName('eid').setDescription('🎉 العد التنازلي للعيدين ويوم عرفة'),
        new SlashCommandBuilder().setName('events').setDescription('🗓️ تقويم مناسبات السنة الهجرية'),
        new SlashCommandBuilder().setName('qibla').setDescription('🧭 اتجاه القبلة لمدينتك'),
        new SlashCommandBuilder().setName('hijri').setDescription('📅 التاريخ الهجري والميلادي'),
        new SlashCommandBuilder().setName('tasbih').setDescription('📿 سبحة إلكترونية تفاعلية بالأزرار'),
        new SlashCommandBuilder().setName('ayah').setDescription('📖 آية قرآنية قصيرة'),
        new SlashCommandBuilder().setName('hadith').setDescription('✨ حديث نبوي شريف'),
        new SlashCommandBuilder().setName('dua').setDescription('🤲 دعاء مبارك'),
        new SlashCommandBuilder().setName('azkar').setDescription('📿 أذكار ما بعد الصلاة'),
        new SlashCommandBuilder().setName('sabah').setDescription('🌅 أذكار الصباح'),
        new SlashCommandBuilder().setName('masa').setDescription('🌇 أذكار المساء'),
        new SlashCommandBuilder().setName('kahf').setDescription('📖 تذكير سورة الكهف'),
        new SlashCommandBuilder()
            .setName('voiceadhan')
            .setDescription('🔊 تشغيل أو اختبار الأذان في الروم الصوتي')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
            .addStringOption((o) =>
                o.setName('action').setDescription('الإجراء').setRequired(true).addChoices(
                    { name: '🔊 تشغيل الآن في رومي الصوتي', value: 'play' },
                    { name: '⏹️ إيقاف وخروج', value: 'stop' },
                    { name: 'ℹ️ حالة الصوت', value: 'status' }
                )
            ),
        new SlashCommandBuilder().setName('testadhan').setDescription('🔔 تجربة الأذان (للإدارة)').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
        new SlashCommandBuilder().setName('settings').setDescription('⚙️ عرض الإعدادات الحالية').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
        new SlashCommandBuilder()
            .setName('owner')
            .setDescription('👑 تحكم مالك البوت (الوصف، الحالة بدون Watching، السيرفرات)')
            .addStringOption((o) =>
                o.setName('action').setDescription('الإجراء').setRequired(true).addChoices(
                    { name: '📊 قائمة كل السيرفرات واللوق', value: 'servers' },
                    { name: '📝 تعديل وصف البوت (About Me)', value: 'description' },
                    { name: '✨ تعديل الحالة المخصصة (بدون Watching)', value: 'status' },
                    { name: '🔄 مزامنة البروفايل الآن', value: 'sync' }
                )
            )
            .addStringOption((o) => o.setName('value').setDescription('النص الجديد (للوصف أو الحالة)'))
            .addStringOption((o) => o.setName('type').setDescription('نوع الحالة').addChoices(
                { name: '✨ مخصص (بدون Watching)', value: 'custom' },
                { name: '🎮 Playing', value: 'playing' },
                { name: '🎧 Listening', value: 'listening' },
                { name: '🏆 Competing', value: 'competing' }
            )),
        new SlashCommandBuilder()
            .setName('setup')
            .setDescription('🛠️ ضبط القناة والدولة والإمارة/المدينة والخيارات')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
            .addChannelOption((opt) => opt.setName('channel').setDescription('قناة التنبيهات').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement))
            .addChannelOption((opt) => opt.setName('voice_channel').setDescription('روم صوتي للأذان التلقائي').addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice))
            .addChannelOption((opt) => opt.setName('status_channel').setDescription('قناة صوتية يُعرض في اسمها وقت الصلاة القادمة').addChannelTypes(ChannelType.GuildVoice))
            .addStringOption((opt) => opt.setName('country').setDescription('الدولة (عربي أو إنجليزي)').setAutocomplete(true))
            .addStringOption((opt) => opt.setName('city').setDescription('الإمارة / المدينة').setAutocomplete(true))
            .addStringOption((opt) => opt.setName('method').setDescription('طريقة الحساب').addChoices(...methodChoices))
            .addStringOption((opt) => opt.setName('school').setDescription('المذهب').addChoices({ name: 'قياسي', value: '0' }, { name: 'حنفي', value: '1' }))
            .addStringOption((opt) => opt.setName('embed_style').setDescription('تصميم الإيمبد').addChoices(
                { name: '✨ فاخر', value: 'luxury' },
                { name: '📅 مفصّل', value: 'detailed' },
                { name: '💎 مختصر', value: 'minimal' },
                { name: '🕰️ كلاسيكي', value: 'classic' }
            ))
            .addStringOption((opt) => opt.setName('banner').setDescription('صور المساجد').addChoices(
                { name: '🔄 تلقائي لكل صلاة (5 صور)', value: 'auto' },
                { name: '🌙 رمضان والعيد', value: 'ramadan' },
                { name: '🌅 الفجر', value: 'dawn' },
                { name: '☀️ الظهر', value: 'day' },
                { name: '🌤️ العصر', value: 'asr' },
                { name: '🌇 المغرب', value: 'maghrib' },
                { name: '🌃 العشاء', value: 'twilight' },
                { name: '🚫 بدون صورة', value: 'none' }
            ))
            .addStringOption((opt) => opt.setName('lang').setDescription('اللغة').addChoices({ name: 'العربية', value: 'ar' }, { name: 'English', value: 'en' }))
            .addStringOption((opt) => opt.setName('mention').setDescription('المنشن').addChoices({ name: 'بدون', value: 'none' }, { name: '@everyone', value: 'everyone' }, { name: '@here', value: 'here' }))
            .addRoleOption((opt) => opt.setName('mention_role').setDescription('أو رتبة للمنشن'))
            .addBooleanOption((opt) => opt.setName('voice_adhan').setDescription('تشغيل الأذان الصوتي بالروم تلقائياً'))
            .addBooleanOption((opt) => opt.setName('ramadan_mode').setDescription('وضع رمضان التلقائي (الإمساك/السحور/الإفطار)'))
            .addBooleanOption((opt) => opt.setName('auto_occasions').setDescription('تهاني رمضان والعيد والمناسبات تلقائياً'))
            .addBooleanOption((opt) => opt.setName('auto_theme').setDescription('لون وصورة مختلفة لكل صلاة'))
            .addBooleanOption((opt) => opt.setName('pre_reminder').setDescription('تذكير قبل الأذان'))
            .addBooleanOption((opt) => opt.setName('adhan_audio').setDescription('إرفاق ملف adhan.mp3'))
            .addBooleanOption((opt) => opt.setName('daily_schedule').setDescription('نشر جدول اليوم تلقائياً'))
            .addBooleanOption((opt) => opt.setName('friday_kahf').setDescription('تذكير سورة الكهف الجمعة'))
            .addBooleanOption((opt) => opt.setName('copy_profile').setDescription('نسخ أيقونة وبانر السيرفر للبوت'))
            .addStringOption((opt) => opt.setName('bot_nickname').setDescription('اسم البوت في السيرفر (reset للافتراضي)'))
            .addStringOption((opt) => opt.setName('embed_color').setDescription('لون الإيمبد Hex مثل #e5bf52'))
            .addStringOption((opt) => opt.setName('embed_footer').setDescription('نص التذييل')),
    ].map((c) => c.toJSON());
}

async function registerCommands(token, clientId) {
    const rest = new REST().setToken(token);
    try {
        await rest.put(Routes.applicationCommands(clientId), { body: buildCommandDefinitions() });
        console.log('✅ تم تسجيل 25 أمر Slash + Autocomplete');
    } catch (err) {
        console.error('❌ تسجيل الأوامر:', err.message);
    }
}

function isServerAdmin(perms) {
    return Boolean(perms && (perms.has(PermissionFlagsBits.Administrator) || perms.has(PermissionFlagsBits.ManageGuild)));
}

function formatUptime(sec) {
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
    return d > 0 ? `${d}ي ${h}س` : h > 0 ? `${h}س ${m}د` : `${m}د`;
}

function buildDashboardButtons(clientId, guildId, dashboardUrl) {
    const row = new ActionRowBuilder();
    if (dashboardUrl) {
        const base = dashboardUrl.replace(/\/+$/, '');
        if (guildId) row.addComponents(new ButtonBuilder().setStyle(ButtonStyle.Link).setURL(`${base}/server/${guildId}`).setLabel('⚙️ تعديل السيرفر'));
        row.addComponents(new ButtonBuilder().setStyle(ButtonStyle.Link).setURL(base).setLabel('🌐 الموقع'));
    }
    const invite = buildInviteUrl(clientId);
    if (invite) row.addComponents(new ButtonBuilder().setStyle(ButtonStyle.Link).setURL(invite).setLabel('➕ إضافة البوت'));
    return row.components.length ? [row] : [];
}

function buildInfoEmbed(client, guild, dashboardUrl) {
    const base = (dashboardUrl || '').replace(/\/+$/, '');
    const embed = new EmbedBuilder()
        .setAuthor({ name: `${APP_NAME} • ${CREDIT_TEXT}` })
        .setTitle(`🕌 ${APP_NAME}`)
        .setDescription([
            `> مواقيت الصلاة، الأذان الصوتي، رمضان والأعياد، والأذكار — **220+ دولة**.`,
            base ? `🌐 ${base}` : '',
            '🎛️ التحكم من دسكورد: `/panel` أو `/setup`',
        ].filter(Boolean).join('\n'))
        .addFields(
            { name: 'السيرفرات', value: `**${client.guilds?.cache?.size ?? 0}**`, inline: true },
            { name: 'الدول', value: `**${COUNTRIES.length}+**`, inline: true },
            { name: 'التشغيل', value: `\`${formatUptime(process.uptime())}\``, inline: true },
            { name: 'البنق', value: `\`${Math.max(0, Math.round(client.ws?.ping ?? 0))}ms\``, inline: true },
            { name: 'طرق الحساب', value: `**${METHODS.length}**`, inline: true },
            { name: 'المطور', value: `**${CREDIT_TEXT}**`, inline: true }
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

function buildSettingsEmbed(guild, settings, dashboardUrl) {
    const on = (v) => (v ? '✅' : '⛔');
    const loc = formatLocationBadge(settings);
    const embed = new EmbedBuilder()
        .setTitle(`⚙️ ${guild.name}`)
        .setColor(0xE5BF52)
        .addFields(
            { name: 'القناة', value: settings.channelId ? `<#${settings.channelId}>` : '—', inline: true },
            { name: 'المنطقة', value: loc, inline: true },
            { name: 'المنشن', value: describeMention(settings.mention), inline: true },
            { name: 'التصميم', value: `\`${settings.embedStyle}\` / \`${settings.embedBannerMode}\``, inline: true },
            { name: 'الصوت', value: settings.voiceChannelId ? `<#${settings.voiceChannelId}> (${on(settings.voiceAdhan)})` : '—', inline: true },
            { name: 'ساعة التوقيت', value: settings.statusChannelId ? `<#${settings.statusChannelId}>` : '—', inline: true },
            {
                name: 'الميزات',
                value: `${on(settings.preReminder)} قبل الأذان • ${on(settings.adhanAudio)} MP3 • ${on(settings.autoPrayerTheme !== false)} 5 ثيمات\n${on(settings.ramadanMode !== false)} رمضان • ${on(settings.autoOccasions !== false)} الأعياد • ${on(settings.dailySchedule)} الجدول اليومي • ${on(settings.fridayKahf)} الكهف`,
                inline: false,
            }
        )
        .setFooter({ text: CREDIT_TEXT })
        .setTimestamp();
    if (dashboardUrl) {
        embed.addFields({ name: '🌐 الموقع', value: `${dashboardUrl.replace(/\/+$/, '')}/server/${guild.id}`, inline: false });
    }
    return embed;
}

function buildControlPanelMessage(guild, settings, dashboardUrl, page = 'basic') {
    const on = (v) => (v ? 'ON' : 'OFF');
    const st = (v) => (v ? ButtonStyle.Success : ButtonStyle.Secondary);
    const embed = buildSettingsEmbed(guild, settings, dashboardUrl);
    embed.setTitle(
        page === 'ramadan' ? `🌙 رمضان والصوت — ${guild.name}`
            : page === 'style' ? `🎨 المظهر — ${guild.name}`
                : `🎛️ لوحة ${guild.name}`
    );
    embed.setDescription(
        page === 'ramadan' ? '> اضبط الروم الصوتي، ساعة التوقيت، رمضان، والأعياد:'
            : page === 'style' ? '> خصّص تصميم الإيمبد، صور المساجد، والتفاصيل:'
                : '> عدّل كل إعدادات البوت مباشرة من هنا (بدون فتح الموقع):'
    );

    const rows = [];
    if (page === 'ramadan') {
        rows.push(new ActionRowBuilder().addComponents(
            new ChannelSelectMenuBuilder().setCustomId('pb:voice').setPlaceholder('🔊 اختر روم الأذان الصوتي...').addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
        ));
        rows.push(new ActionRowBuilder().addComponents(
            new ChannelSelectMenuBuilder().setCustomId('pb:status').setPlaceholder('🕒 اختر قناة التوقيت الحية...').addChannelTypes(ChannelType.GuildVoice)
        ));
        rows.push(new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('pb:toggle:voiceAdhan:ramadan').setStyle(st(settings.voiceAdhan)).setLabel(`صوت بالروم: ${on(settings.voiceAdhan)}`),
            new ButtonBuilder().setCustomId('pb:toggle:ramadanMode:ramadan').setStyle(st(settings.ramadanMode !== false)).setLabel(`رمضان: ${on(settings.ramadanMode !== false)}`),
            new ButtonBuilder().setCustomId('pb:toggle:autoOccasions:ramadan').setStyle(st(settings.autoOccasions !== false)).setLabel(`الأعياد: ${on(settings.autoOccasions !== false)}`),
            new ButtonBuilder().setCustomId('pb:toggle:whiteDaysReminder:ramadan').setStyle(st(settings.whiteDaysReminder)).setLabel(`البيض: ${on(settings.whiteDaysReminder)}`),
            new ButtonBuilder().setCustomId('pb:toggle:monThuFasting:ramadan').setStyle(st(settings.monThuFasting)).setLabel(`إثنين/خميس: ${on(settings.monThuFasting)}`)
        ));
    } else if (page === 'style') {
        rows.push(new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('pb:style').setPlaceholder('🎨 تصميم الإيمبد...').addOptions([
                { label: '✨ فاخر', value: 'luxury', default: settings.embedStyle === 'luxury' },
                { label: '📅 مفصّل بالجدول', value: 'detailed', default: settings.embedStyle === 'detailed' },
                { label: '💎 مختصر', value: 'minimal', default: settings.embedStyle === 'minimal' },
                { label: '🕰️ كلاسيكي', value: 'classic', default: settings.embedStyle === 'classic' },
            ])
        ));
        rows.push(new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('pb:banner').setPlaceholder('🖼️ صور المساجد...').addOptions([
                { label: '🔄 تلقائي لكل صلاة (5 صور)', value: 'auto', default: (settings.embedBannerMode || 'auto') === 'auto' },
                { label: '🌙 رمضان والعيد', value: 'ramadan', default: settings.embedBannerMode === 'ramadan' },
                { label: '🌅 الفجر', value: 'dawn', default: settings.embedBannerMode === 'dawn' },
                { label: '☀️ الظهر', value: 'day', default: settings.embedBannerMode === 'day' },
                { label: '🌤️ العصر', value: 'asr', default: settings.embedBannerMode === 'asr' },
                { label: '🌇 المغرب', value: 'maghrib', default: settings.embedBannerMode === 'maghrib' },
                { label: '🌃 العشاء', value: 'twilight', default: settings.embedBannerMode === 'twilight' },
                { label: '🚫 بدون صورة', value: 'none', default: settings.embedBannerMode === 'none' },
            ])
        ));
        rows.push(new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('pb:toggle:autoPrayerTheme:style').setStyle(st(settings.autoPrayerTheme !== false)).setLabel(`5 ثيمات: ${on(settings.autoPrayerTheme !== false)}`),
            new ButtonBuilder().setCustomId('pb:toggle:showHijriDate:style').setStyle(st(settings.showHijriDate !== false)).setLabel(`الهجري: ${on(settings.showHijriDate !== false)}`),
            new ButtonBuilder().setCustomId('pb:toggle:showSunrise:style').setStyle(st(settings.showSunrise)).setLabel(`الشروق: ${on(settings.showSunrise)}`),
            new ButtonBuilder().setCustomId('pb:toggle:showDashboardButton:style').setStyle(st(settings.showDashboardButton !== false)).setLabel(`زر الموقع: ${on(settings.showDashboardButton !== false)}`),
            new ButtonBuilder().setCustomId('pb:toggle:copyProfile:style').setStyle(st(settings.copyProfile)).setLabel(`صورة السيرفر: ${on(settings.copyProfile)}`)
        ));
    } else {
        rows.push(new ActionRowBuilder().addComponents(
            new ChannelSelectMenuBuilder().setCustomId('pb:channel').setPlaceholder('📢 اختر قناة التنبيهات...').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        ));
        rows.push(new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('pb:mention').setPlaceholder('🔔 المنشن عند الأذان...').addOptions([
                { label: '🔕 بدون منشن', value: 'none', default: settings.mention === 'none' },
                { label: '@everyone', value: 'everyone', default: settings.mention === 'everyone' },
                { label: '@here', value: 'here', default: settings.mention === 'here' },
            ])
        ));
        rows.push(new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('pb:toggle:preReminder:basic').setStyle(st(settings.preReminder)).setLabel(`قبل الأذان: ${on(settings.preReminder)}`),
            new ButtonBuilder().setCustomId('pb:toggle:adhanAudio:basic').setStyle(st(settings.adhanAudio)).setLabel(`ملف MP3: ${on(settings.adhanAudio)}`),
            new ButtonBuilder().setCustomId('pb:toggle:afterPrayer:basic').setStyle(st(settings.afterPrayer)).setLabel(`أذكار الصلاة: ${on(settings.afterPrayer)}`),
            new ButtonBuilder().setCustomId('pb:toggle:dailySchedule:basic').setStyle(st(settings.dailySchedule)).setLabel(`الجدول اليومي: ${on(settings.dailySchedule)}`),
            new ButtonBuilder().setCustomId('pb:toggle:fridayKahf:basic').setStyle(st(settings.fridayKahf !== false)).setLabel(`الكهف: ${on(settings.fridayKahf !== false)}`)
        ));
    }

    // Page navigation row
    rows.push(new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('pb:page:basic').setStyle(page === 'basic' ? ButtonStyle.Primary : ButtonStyle.Secondary).setLabel('⚙️ الأساسيات'),
        new ButtonBuilder().setCustomId('pb:page:ramadan').setStyle(page === 'ramadan' ? ButtonStyle.Primary : ButtonStyle.Secondary).setLabel('🌙 رمضان والصوت'),
        new ButtonBuilder().setCustomId('pb:page:style').setStyle(page === 'style' ? ButtonStyle.Primary : ButtonStyle.Secondary).setLabel('🎨 المظهر'),
        new ButtonBuilder().setCustomId('pb:action:test').setStyle(ButtonStyle.Success).setLabel('🔔 تست'),
        new ButtonBuilder().setCustomId('pb:action:schedule').setStyle(ButtonStyle.Secondary).setLabel('📅 جدول اليوم')
    ));

    // Action & Direct Website Link row
    const linkRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('pb:action:sync').setStyle(ButtonStyle.Secondary).setLabel('🖼️ تحديث المظهر')
    );
    if (dashboardUrl) {
        linkRow.addComponents(
            new ButtonBuilder().setStyle(ButtonStyle.Link).setURL(`${dashboardUrl.replace(/\/+$/, '')}/server/${guild.id}`).setLabel('🌐 فتح إعدادات الموقع')
        );
    }
    rows.push(linkRow);

    return { embeds: [embed], components: rows.slice(0, 5) };
}

function buildTasbihMessage(dhikr = 'سُبْحَانَ اللَّهِ', count = 0) {
    const target = count >= 33 ? 100 : 33;
    const embed = new EmbedBuilder()
        .setTitle('📿 السبحة الإلكترونية')
        .setDescription(`**${dhikr}**\n\n# \`${count}\` / \`${target}\``)
        .setColor(0x1F9D6B)
        .setFooter({ text: CREDIT_TEXT });

    const dhikrs = [
        ['sub', 'سبحان الله', 'سُبْحَانَ اللَّهِ'],
        ['hamd', 'الحمد لله', 'الحَمْدُ للَّهِ'],
        ['akbar', 'الله أكبر', 'اللَّهُ أَكْبَرُ'],
        ['ist', 'أستغفر الله', 'أَسْتَغْفِرُ اللَّهَ'],
    ];
    const row = new ActionRowBuilder().addComponents(
        dhikrs.map(([k, lbl]) =>
            new ButtonBuilder()
                .setCustomId(`tasbih:${k}:${k === 'sub' && dhikr.includes('سُبْحَانَ') || k === 'hamd' && dhikr.includes('الحَمْدُ') || k === 'akbar' && dhikr.includes('أَكْبَرُ') || k === 'ist' && dhikr.includes('أَسْتَغْفِرُ') ? count + 1 : 1}`)
                .setStyle(ButtonStyle.Success)
                .setLabel(lbl)
        ).concat([
            new ButtonBuilder().setCustomId('tasbih:reset:0').setStyle(ButtonStyle.Secondary).setLabel('↩️ 0'),
        ])
    );
    return { embeds: [embed], components: [row] };
}

const TASBIH_MAP = {
    sub: 'سُبْحَانَ اللَّهِ',
    hamd: 'الحَمْدُ للَّهِ',
    akbar: 'اللَّهُ أَكْبَرُ',
    ist: 'أَسْتَغْفِرُ اللَّهَ',
};

function setupCommands({ client, settingsStore, scheduler, profileManager, voiceManager = null, botConfig = null, onBotConfigChanged = null, isBotOwner = () => false, getDashboardUrl = () => '' }) {
    client.on(Events.InteractionCreate, async (interaction) => {
        // ── Autocomplete ──
        if (interaction.isAutocomplete()) {
            const focused = interaction.options.getFocused(true);
            const q = String(focused.value || '').trim().toLowerCase();
            if (focused.name === 'country') {
                const matches = COUNTRIES.filter((c) => !q || c.ar.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)).slice(0, 25);
                return interaction.respond(matches.map((c) => ({ name: `${c.flag} ${c.ar} (${c.en})`.slice(0, 100), value: c.code }))).catch(() => {});
            }
            if (focused.name === 'city') {
                const code = interaction.options.getString('country') || settingsStore.get(interaction.guildId)?.country || 'AE';
                const cObj = getCountry(code) || getCountry('AE');
                let choices = (cObj?.cities || []).filter((ct) => !q || ct.ar.toLowerCase().includes(q) || ct.en.toLowerCase().includes(q));
                if (!choices.length && q) choices = [{ en: focused.value.trim(), ar: focused.value.trim() }];
                return interaction.respond(choices.slice(0, 25).map((ct) => ({ name: `${cObj?.flag || '📍'} ${ct.ar} (${ct.en})`.slice(0, 100), value: ct.en }))).catch(() => {});
            }
            return;
        }

        // ── Interactive /tasbih Buttons (open to everyone!) ──
        if (interaction.isButton() && interaction.customId?.startsWith('tasbih:')) {
            const [, key, rawCount] = interaction.customId.split(':');
            if (key === 'reset') return interaction.update(buildTasbihMessage('سُبْحَانَ اللَّهِ', 0));
            const dhikr = TASBIH_MAP[key] || TASBIH_MAP.sub;
            const count = Math.max(0, Math.min(9999, Number(rawCount) || 0));
            return interaction.update(buildTasbihMessage(dhikr, count));
        }

        // ── Interactive /panel Components (Admin only) ──
        if (interaction.isChannelSelectMenu() || interaction.isStringSelectMenu() || interaction.isButton()) {
            if (!interaction.customId?.startsWith('pb:')) return;
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            }
            const guildId = interaction.guildId;
            const prev = settingsStore.get(guildId);
            const dashboardUrl = getDashboardUrl();

            if (interaction.customId === 'pb:channel') {
                const next = settingsStore.set(guildId, { ...prev, channelId: interaction.values[0] });
                scheduler.resetGuildState(guildId); await scheduler.tickGuild(interaction.guild);
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl, 'basic'));
            }
            if (interaction.customId === 'pb:voice') {
                const next = settingsStore.set(guildId, { ...prev, voiceChannelId: interaction.values[0], voiceAdhan: true });
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl, 'ramadan'));
            }
            if (interaction.customId === 'pb:status') {
                const next = settingsStore.set(guildId, { ...prev, statusChannelId: interaction.values[0] });
                scheduler.resetGuildState(guildId); await scheduler.tickGuild(interaction.guild);
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl, 'ramadan'));
            }
            if (interaction.customId === 'pb:mention') {
                const next = settingsStore.set(guildId, { ...prev, mention: interaction.values[0] });
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl, 'basic'));
            }
            if (interaction.customId === 'pb:style') {
                const next = settingsStore.set(guildId, { ...prev, embedStyle: interaction.values[0] });
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl, 'style'));
            }
            if (interaction.customId === 'pb:banner') {
                const next = settingsStore.set(guildId, { ...prev, embedBannerMode: interaction.values[0] });
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl, 'style'));
            }
            if (interaction.customId.startsWith('pb:page:')) {
                const page = interaction.customId.split(':')[2] || 'basic';
                return interaction.update(buildControlPanelMessage(interaction.guild, prev, dashboardUrl, page));
            }
            if (interaction.customId.startsWith('pb:toggle:')) {
                const [, , field, page = 'basic'] = interaction.customId.split(':');
                const patch = {};
                if (field === 'copyProfile') {
                    const flag = !prev.copyProfile;
                    patch.copyProfile = flag;
                    patch.avatarMode = flag ? 'server' : 'logo';
                    patch.bannerMode = flag ? 'server' : 'logo';
                } else {
                    patch[field] = prev[field] === false ? true : !prev[field];
                }
                const next = settingsStore.set(guildId, { ...prev, ...patch });
                scheduler.resetGuildState(guildId); await scheduler.tickGuild(interaction.guild);
                if (field === 'copyProfile') profileManager.applyServerProfile(interaction.guild, { force: true }).catch(() => {});
                return interaction.update(buildControlPanelMessage(interaction.guild, next, dashboardUrl, page));
            }
            if (interaction.customId === 'pb:action:test') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                try {
                    const pd = await getPrayerData(prev);
                    const p = getCurrentPrayer(pd.timings, pd.timezone);
                    await sendPrayerNotification({ client, channel: prev.channelId || interaction.channel, prayerKey: p, ...pd, settings: prev, dashboardUrl });
                    return interaction.editReply(`✅ تم إرسال أذان ${PRAYERS[p].ar}!`);
                } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
            }
            if (interaction.customId === 'pb:action:schedule') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                try {
                    const pd = await getPrayerData(prev);
                    await sendDailySchedule({ client, channel: prev.channelId || interaction.channel, ...pd, settings: prev, dashboardUrl });
                    return interaction.editReply('✅ تم إرسال جدول اليوم!');
                } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
            }
            if (interaction.customId === 'pb:action:sync') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                const res = await profileManager.applyServerProfile(interaction.guild, { force: true });
                return interaction.editReply(res.error ? `❌ ${res.error}` : '🖼️ تم التحديث!');
            }
            return;
        }

        if (!interaction.isChatInputCommand()) return;
        const guildId = interaction.guildId;
        const settings = guildId ? settingsStore.get(guildId) : settingsStore.get('default');
        const dashboardUrl = getDashboardUrl();
        const base = (dashboardUrl || '').replace(/\/+$/, '');

        if (interaction.commandName === 'panel') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) {
                return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            }
            return interaction.reply({ ...buildControlPanelMessage(interaction.guild, settings, dashboardUrl), flags: MessageFlags.Ephemeral });
        }

        if (interaction.commandName === 'info' || interaction.commandName === 'dashboard') {
            return interaction.reply({
                embeds: [buildInfoEmbed(client, interaction.guild, dashboardUrl)],
                components: buildDashboardButtons(client.user?.id, interaction.guild?.id, dashboardUrl),
            });
        }

        if (interaction.commandName === 'help') {
            const embed = new EmbedBuilder()
                .setAuthor({ name: `${APP_NAME} • ${CREDIT_TEXT}` })
                .setTitle('📖 الأوامر')
                .setDescription([
                    '**🕌 الصلاة والوقت:** `/prayertimes` · `/nextprayer` · `/imsak` · `/qibla` · `/hijri`',
                    '**🌙 رمضان والأعياد:** `/ramadan` · `/eid` · `/events`',
                    '**📿 الأذكار والمحتوى:** `/tasbih` · `/ayah` · `/hadith` · `/dua` · `/azkar` · `/sabah` · `/masa` · `/kahf`',
                    '**🎛️ الإدارة:** `/panel` · `/setup` · `/settings` · `/voiceadhan` · `/testadhan`',
                    '**ℹ️ البوت:** `/info` · `/dashboard`',
                ].join('\n'))
                .setColor(0xE5BF52)
                .setFooter({ text: CREDIT_TEXT });
            if (base) embed.setThumbnail(`${base}/assets/logo.jpg`);
            return interaction.reply({ embeds: [embed], components: buildDashboardButtons(client.user?.id, interaction.guild?.id, dashboardUrl) });
        }

        if (interaction.commandName === 'tasbih') {
            return interaction.reply(buildTasbihMessage('سُبْحَانَ اللَّهِ', 0));
        }

        if (interaction.commandName === 'ayah') {
            const a = getRandomAyah();
            return interaction.reply({ embeds: [new EmbedBuilder().setTitle('📖 آية كريمة').setDescription(`### ${a.text}\n— *${a.ref}*`).setColor(0x1F9D6B).setFooter({ text: CREDIT_TEXT })] });
        }

        if (interaction.commandName === 'hadith') {
            const h = getRandomHadith();
            return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✨ حديث شريف').setDescription(`> ${h.text}\n— *${h.ref}*`).setColor(0xE5BF52).setFooter({ text: CREDIT_TEXT })] });
        }

        if (interaction.commandName === 'dua') {
            return interaction.reply({ embeds: [new EmbedBuilder().setDescription(`### 🤲 ${getRandomDua()}`).setColor(0x1F9D6B).setFooter({ text: CREDIT_TEXT })] });
        }

        if (interaction.commandName === 'prayertimes' || interaction.commandName === 'imsak') {
            await interaction.deferReply();
            try {
                const pd = await getPrayerData(settings);
                const hhmm = formatHHMMInZone(pd.timezone);
                const loc = formatLocationBadge(settings);
                if (interaction.commandName === 'imsak') {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: loc })
                        .setTitle('🌙 الإمساك والإفطار اليوم')
                        .addFields(
                            { name: '🌙 الإمساك', value: `\`${pd.imsak}\``, inline: true },
                            { name: '🌅 الفجر', value: `\`${pd.timings.Fajr}\``, inline: true },
                            { name: '🌤️ الشروق', value: `\`${pd.sunrise || '--:--'}\``, inline: true },
                            { name: '🌇 الإفطار (المغرب)', value: `\`${pd.timings.Maghrib}\``, inline: true }
                        )
                        .setColor(0xE5BF52)
                        .setFooter({ text: buildFooterText(loc) });
                    if (base) embed.setImage(`${base}/assets/banner-ramadan.jpg`);
                    return interaction.editReply({ embeds: [embed] });
                }
                const lines = PRAYER_ORDER.map((p) => `${pd.timings[p] <= hhmm ? '✅' : '⬜'} ${PRAYERS[p].emoji} **${PRAYERS[p].ar}** \`${pd.timings[p]}\``);
                if (pd.sunrise) lines.splice(1, 0, `🌤️ **الشروق** \`${pd.sunrise}\``);
                const embed = new EmbedBuilder()
                    .setAuthor({ name: loc })
                    .setTitle('🕌 مواقيت اليوم')
                    .setDescription([pd.hijri ? `**${pd.hijri.formattedAr}**\n` : '', lines.join('\n'), pd.qibla ? `\n🧭 القبلة: \`${pd.qibla.degrees}°\` (${pd.qibla.dirAr})` : ''].filter(Boolean).join('\n'))
                    .setColor(0xE5BF52)
                    .setFooter({ text: buildFooterText(`${loc} • يتجدد يومياً`) });
                if (base) embed.setThumbnail(`${base}/assets/logo.jpg`);
                return interaction.editReply({ embeds: [embed] });
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'ramadan') {
            await interaction.deferReply();
            try {
                const pd = await getPrayerData(settings);
                const loc = formatLocationBadge(settings);
                const inRamadan = isRamadan(pd.hijri);
                const daysLeft = daysUntilHijriDate(pd.hijri, 9, 1);
                const embed = new EmbedBuilder()
                    .setAuthor({ name: loc })
                    .setTitle(inRamadan ? `🌙 رمضان كريم — اليوم ${pd.hijri?.day || ''}` : '🌙 العد التنازلي لرمضان')
                    .setDescription(
                        inRamadan
                            ? `🌙 **الإمساك:** \`${pd.imsak}\`  ┆  🌅 **الفجر:** \`${pd.timings.Fajr}\`  ┆  🌇 **الإفطار:** \`${pd.timings.Maghrib}\``
                            : `متبقي تقريباً **${daysLeft} يوم** على شهر رمضان المبارك ✨\n*(حسب الرؤية الشرعية)*`
                    )
                    .setColor(0xE5BF52)
                    .setFooter({ text: buildFooterText(pd.hijri?.formattedAr || loc) });
                if (base) embed.setImage(`${base}/assets/banner-ramadan.jpg`);
                return interaction.editReply({ embeds: [embed] });
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'eid') {
            await interaction.deferReply();
            try {
                const pd = await getPrayerData(settings);
                const fitr = daysUntilHijriDate(pd.hijri, 10, 1);
                const arafah = daysUntilHijriDate(pd.hijri, 12, 9);
                const adha = daysUntilHijriDate(pd.hijri, 12, 10);
                const embed = new EmbedBuilder()
                    .setTitle('🎉 الأعياد والمناسبات القادمة')
                    .addFields(
                        { name: '🎉 عيد الفطر', value: fitr === 0 ? '**اليوم! كل عام وأنتم بخير**' : `~ **${fitr}** يوم`, inline: true },
                        { name: '🕋 يوم عرفة', value: arafah === 0 ? '**اليوم!**' : `~ **${arafah}** يوم`, inline: true },
                        { name: '🐑 عيد الأضحى', value: adha === 0 ? '**اليوم! عيدكم مبارك**' : `~ **${adha}** يوم`, inline: true }
                    )
                    .setColor(0xE5BF52)
                    .setFooter({ text: buildFooterText('تقريبي حسب الرؤية • ' + (pd.hijri?.formattedAr || '')) });
                if (base) embed.setImage(`${base}/assets/banner-ramadan.jpg`);
                return interaction.editReply({ embeds: [embed] });
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'events') {
            await interaction.deferReply();
            try {
                const pd = await getPrayerData(settings);
                const upcoming = getUpcomingOccasions(pd.hijri);
                const desc = upcoming.map((o) => `${o.emoji} **${o.title}** — ${o.daysLeft === 0 ? '**اليوم!**' : `~ ${o.daysLeft} يوم`} *(${o.hijriLabel})*`).join('\n');
                const embed = new EmbedBuilder()
                    .setTitle(`🗓️ السنة الهجرية ${pd.hijri?.year || ''}`)
                    .setDescription(desc || '—')
                    .setColor(0xE5BF52)
                    .setFooter({ text: buildFooterText(pd.hijri?.formattedAr || CREDIT_TEXT) });
                return interaction.editReply({ embeds: [embed] });
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'nextprayer') {
            await interaction.deferReply();
            try {
                const pd = await getPrayerData(settings);
                const next = getNextPrayerInfo(pd.timings, pd.timezone, new Date(), settings.lang);
                return interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`⏭️ ${next.info.ar} ${next.info.emoji}`).setDescription(`\`${next.time}\` • <t:${next.unixSec}:R> — ${next.remainingText}`).setColor(0xE5BF52).setFooter({ text: buildFooterText(formatLocationBadge(settings)) })] });
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'qibla') {
            await interaction.deferReply();
            try {
                const { qibla } = await getPrayerData(settings);
                if (!qibla) return interaction.editReply('❌ غير متوفر.');
                return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🧭 اتجاه القبلة').setDescription(`### **${qibla.degrees}°** — ${qibla.dirAr} (${qibla.dirEn})`).setColor(0x1F9D6B).setFooter({ text: buildFooterText(formatLocationBadge(settings)) })] });
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'hijri') {
            await interaction.deferReply();
            try {
                const { hijri, timezone } = await getPrayerData(settings);
                const greg = new Intl.DateTimeFormat('ar-AE', { timeZone: timezone, dateStyle: 'full' }).format(new Date());
                return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('📅 التاريخ اليوم').addFields({ name: '🌙 الهجري', value: hijri?.formattedAr || '—', inline: true }, { name: '☀️ الميلادي', value: greg, inline: true }).setColor(0xE5BF52).setFooter({ text: CREDIT_TEXT })] });
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'voiceadhan') {
            if (!isServerAdmin(interaction.memberPermissions)) return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            const act = interaction.options.getString('action');
            if (!voiceManager) return interaction.reply({ content: '⚠️ ميزة الصوت غير مفعّلة.', flags: MessageFlags.Ephemeral });
            if (act === 'status') {
                return interaction.reply({
                    content: `🔊 الصوت: ${voiceManager.isAvailable() ? 'جاهز ✅' : 'غير مثبت'} | ملف \`adhan.mp3\`: ${voiceManager.hasAudioFile() ? 'موجود ✅' : 'مفقود ❌'} | الروم المحفوظ: ${settings.voiceChannelId ? `<#${settings.voiceChannelId}>` : '—'}`,
                    flags: MessageFlags.Ephemeral,
                });
            }
            if (act === 'stop') {
                const stopped = voiceManager.stopInGuild(guildId);
                return interaction.reply({ content: stopped ? '⏹️ تم إيقاف الأذان.' : 'لا يوجد تشغيل حالي.', flags: MessageFlags.Ephemeral });
            }
            const vc = interaction.member?.voice?.channel || (settings.voiceChannelId ? await voiceManager.resolveVoiceChannel(settings.voiceChannelId) : null);
            if (!vc) return interaction.reply({ content: '❌ ادخل روم صوتي أو حدد `voice_channel` في `/setup`.', flags: MessageFlags.Ephemeral });
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const res = await voiceManager.playAdhanInChannel(vc);
            return interaction.editReply(res.ok ? `🔊 بدأ الأذان في **${vc.name}**!` : `❌ ${res.reason}`);
        }

        if (interaction.commandName === 'testadhan') {
            if (!isServerAdmin(interaction.memberPermissions)) return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            try {
                const pd = await getPrayerData(settings);
                const p = getCurrentPrayer(pd.timings, pd.timezone);
                await sendPrayerNotification({ client, channel: interaction.channel, prayerKey: p, ...pd, settings, dashboardUrl });
                return interaction.editReply(`✅ تم إرسال أذان ${PRAYERS[p].ar}!`);
            } catch (err) { return interaction.editReply(`❌ ${err.message}`); }
        }

        if (interaction.commandName === 'azkar') { await interaction.deferReply(); try { const pd = await getPrayerData(settings); await sendPostPrayerAdhkar({ client, channel: interaction.channel, prayerKey: getCurrentPrayer(pd.timings, pd.timezone), settings }); return interaction.deleteReply().catch(() => {}); } catch (e) { return interaction.editReply(`❌ ${e.message}`); } }
        if (interaction.commandName === 'sabah') { await interaction.deferReply(); try { await sendMorningAdhkar({ client, channel: interaction.channel, settings }); return interaction.deleteReply().catch(() => {}); } catch (e) { return interaction.editReply(`❌ ${e.message}`); } }
        if (interaction.commandName === 'masa') { await interaction.deferReply(); try { await sendEveningAdhkar({ client, channel: interaction.channel, settings }); return interaction.deleteReply().catch(() => {}); } catch (e) { return interaction.editReply(`❌ ${e.message}`); } }
        if (interaction.commandName === 'kahf') { await interaction.deferReply(); try { await sendFridayKahf({ client, channel: interaction.channel, settings }); return interaction.deleteReply().catch(() => {}); } catch (e) { return interaction.editReply(`❌ ${e.message}`); } }

        if (interaction.commandName === 'owner') {
            if (!isBotOwner(interaction.user.id)) {
                return interaction.reply({ content: '👑 هذا الأمر مخصص لمالك البوت فقط.', flags: MessageFlags.Ephemeral });
            }
            const act = interaction.options.getString('action');
            const val = interaction.options.getString('value');
            const stype = interaction.options.getString('type');

            if (act === 'servers') {
                const lines = [...client.guilds.cache.values()]
                    .sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0))
                    .slice(0, 20)
                    .map((g) => {
                        const s = settingsStore.get(g.id);
                        return `• **${g.name}** (\`${g.id}\`) — ${g.memberCount ?? '?'} عضو | ${s.channelId ? '✅' : '○'} | ${s.city}`;
                    });
                const logs = scheduler.getRecentLogs().slice(0, 5)
                    .map((l) => `${l.ok ? '✅' : '❌'} ${l.guild} — ${l.event}`);
                const embed = new EmbedBuilder()
                    .setTitle(`👑 سيرفرات البوت (${client.guilds.cache.size})`)
                    .setDescription((lines.join('\n') || '—') + (logs.length ? `\n\n**آخر التنبيهات:**\n${logs.join('\n')}` : ''))
                    .setColor(0xE5BF52)
                    .setFooter({ text: CREDIT_TEXT });
                return interaction.reply({ embeds: [embed], components: buildDashboardButtons(client.user?.id, null, dashboardUrl), flags: MessageFlags.Ephemeral });
            }
            if (!botConfig) return interaction.reply({ content: '⚠️ غير متوفر.', flags: MessageFlags.Ephemeral });
            if (act === 'sync') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                if (onBotConfigChanged) await onBotConfigChanged();
                return interaction.editReply('✅ تم تحديث الوصف والحالة المخصصة على Discord!');
            }
            if (act === 'description') {
                if (!val) return interaction.reply({ content: `📝 الوصف الحالي:\n\`\`\`${botConfig.get().description}\`\`\``, flags: MessageFlags.Ephemeral });
                const res = botConfig.update({ description: val });
                if (!res.ok) return interaction.reply({ content: `❌ ${res.errors.join(' | ')}`, flags: MessageFlags.Ephemeral });
                if (onBotConfigChanged) await onBotConfigChanged();
                return interaction.reply({ content: '✅ تم تحديث وصف البوت (About Me) على Discord!', flags: MessageFlags.Ephemeral });
            }
            if (act === 'status') {
                const patch = {};
                if (val) patch.statusLines = val.split('|').map((x) => x.trim()).filter(Boolean);
                if (stype) patch.statusType = stype;
                const res = botConfig.update(patch);
                if (!res.ok) return interaction.reply({ content: `❌ ${res.errors.join(' | ')}`, flags: MessageFlags.Ephemeral });
                if (onBotConfigChanged) await onBotConfigChanged();
                return interaction.reply({ content: '✅ تم تحديث الحالة المخصصة (بدون Watching) فوراً!', flags: MessageFlags.Ephemeral });
            }
            return;
        }

        if (interaction.commandName === 'settings') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            return interaction.reply({ embeds: [buildSettingsEmbed(interaction.guild, settings, dashboardUrl)], components: buildDashboardButtons(client.user?.id, interaction.guild.id, dashboardUrl), flags: MessageFlags.Ephemeral });
        }

        if (interaction.commandName === 'setup') {
            if (!interaction.guild || !isServerAdmin(interaction.memberPermissions)) return interaction.reply({ content: '❌ للإدارة فقط.', flags: MessageFlags.Ephemeral });
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const patch = {};
            const ch = interaction.options.getChannel('channel'); if (ch) patch.channelId = ch.id;
            const vc = interaction.options.getChannel('voice_channel'); if (vc) patch.voiceChannelId = vc.id;
            const sc = interaction.options.getChannel('status_channel'); if (sc) patch.statusChannelId = sc.id;

            for (const [opt, fld] of [['country', 'country'], ['city', 'city'], ['method', 'method'], ['school', 'school'], ['embed_style', 'embedStyle'], ['banner', 'embedBannerMode'], ['lang', 'lang']]) {
                const v = interaction.options.getString(opt); if (v !== null) patch[fld] = v;
            }
            if (patch.country && !patch.city) {
                const co = getCountry(patch.country);
                if (co) { patch.city = co.city; if (!patch.method) patch.method = co.method; }
            }
            const mr = interaction.options.getRole('mention_role');
            const mc = interaction.options.getString('mention');
            if (mr) patch.mention = mr.id; else if (mc !== null) patch.mention = mc;

            for (const [opt, fld] of [
                ['voice_adhan', 'voiceAdhan'], ['ramadan_mode', 'ramadanMode'], ['auto_occasions', 'autoOccasions'],
                ['auto_theme', 'autoPrayerTheme'], ['pre_reminder', 'preReminder'], ['adhan_audio', 'adhanAudio'],
                ['daily_schedule', 'dailySchedule'], ['friday_kahf', 'fridayKahf'], ['copy_profile', 'copyProfile'],
            ]) {
                const v = interaction.options.getBoolean(opt); if (v !== null) patch[fld] = v;
            }
            const nick = interaction.options.getString('bot_nickname'); if (nick !== null) patch.botNickname = nick.trim().toLowerCase() === 'reset' ? '' : nick.trim();
            const col = interaction.options.getString('embed_color'); if (col !== null) patch.embedColor = col.trim();
            const ft = interaction.options.getString('embed_footer'); if (ft !== null) patch.embedFooter = ft.trim();

            const prev = settingsStore.get(guildId);
            const { settings: next, errors } = sanitizeSettings(patch, prev, interaction.guild);
            if (errors.length) return interaction.editReply(`❌ أخطاء:\n- ${errors.join('\n- ')}`);

            if (next.city !== prev.city || next.country !== prev.country || next.method !== prev.method || next.school !== prev.school) {
                try { await getPrayerData(next, { force: true }); }
                catch (err) { return interaction.editReply(`❌ موقع غير صالح: ${err.message}`); }
            }
            const saved = settingsStore.set(guildId, next);
            scheduler.resetGuildState(guildId); await scheduler.tickGuild(interaction.guild);
            if (saved.copyProfile !== prev.copyProfile || saved.botNickname !== prev.botNickname) {
                await profileManager.applyServerProfile(interaction.guild, { force: true });
            }
            return interaction.editReply({ content: '✅ تم الحفظ!', embeds: [buildSettingsEmbed(interaction.guild, saved, dashboardUrl)], components: buildDashboardButtons(client.user?.id, interaction.guild.id, dashboardUrl) });
        }
    });

    client.on(Events.MessageCreate, async (message) => {
        if (message.author.bot || !message.guild) return;
        const c = message.content.trim().toLowerCase();
        const settings = settingsStore.get(message.guild.id);
        const dashboardUrl = getDashboardUrl();

        if (c === 'info' || c === 'معلومات' || c === 'لوحة' || c === 'dashboard') {
            return message.channel.send({ embeds: [buildInfoEmbed(client, message.guild, dashboardUrl)], components: buildDashboardButtons(client.user?.id, message.guild.id, dashboardUrl) }).catch(() => {});
        }
        if (c === 'tasbih' || c === 'سبحة' || c === 'تسبيح') {
            return message.channel.send(buildTasbihMessage('سُبْحَانَ اللَّهِ', 0)).catch(() => {});
        }
        if (c === 'test' || c === 'تست') {
            if (!isServerAdmin(message.member?.permissions)) return;
            try { const pd = await getPrayerData(settings); await sendPrayerNotification({ client, channel: message.channel, prayerKey: getCurrentPrayer(pd.timings, pd.timezone), ...pd, settings, dashboardUrl }); } catch {}
            return;
        }
        if (c === 'azkar' || c === 'اذكار' || c === 'أذكار') { try { const pd = await getPrayerData(settings); await sendPostPrayerAdhkar({ client, channel: message.channel, prayerKey: getCurrentPrayer(pd.timings, pd.timezone), settings }); } catch {} return; }
        if (c === 'sabah' || c === 'صباح') { sendMorningAdhkar({ client, channel: message.channel, settings }).catch(() => {}); return; }
        if (c === 'masa' || c === 'مساء') { sendEveningAdhkar({ client, channel: message.channel, settings }).catch(() => {}); return; }
        if (c === 'kahf' || c === 'كهف') { sendFridayKahf({ client, channel: message.channel, settings }).catch(() => {}); return; }
        if (c === 'تذكير' || c === 'pre') {
            if (!isServerAdmin(message.member?.permissions)) return;
            try { const pd = await getPrayerData(settings); const next = getNextPrayerInfo(pd.timings, pd.timezone, new Date(), settings.lang); await sendPrePrayerReminder({ client, channel: message.channel, prayerKey: next.key, ...pd, settings, dashboardUrl }); } catch {}
        }
    });
}

module.exports = {
    registerCommands, setupCommands, buildCommandDefinitions,
    buildInfoEmbed, buildDashboardButtons, buildControlPanelMessage,
    buildTasbihMessage, buildInviteUrl,
};
