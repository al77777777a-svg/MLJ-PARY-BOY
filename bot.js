// ╔══════════════════════════════════════════════════════════╗
// ║        MLJ-PARY-BOY — Prayer & Adhkar Discord Bot        ║
// ║                      Made by MsTe                        ║
// ╚══════════════════════════════════════════════════════════╝

require('dotenv').config();
const { Client, GatewayIntentBits, Events, ActivityType } = require('discord.js');
const { APP_NAME, CREDIT_TEXT } = require('./options');
const { createSettingsStore } = require('./settings');
const { createServerProfileManager } = require('./server-profile');
const { createScheduler } = require('./scheduler');
const { registerCommands, setupCommands, buildInfoEmbed, buildDashboardButtons } = require('./commands');
const { createDashboard } = require('./dashboard');

const TOKEN = (process.env.DISCORD_TOKEN || '').trim();
if (!TOKEN) {
    console.error('❌ يرجى تعبئة DISCORD_TOKEN في ملف .env');
    process.exit(1);
}

// ─── Core Services ─────────────────────────────────────────
const settingsStore = createSettingsStore();
const profileManager = createServerProfileManager({ settingsStore });

// ─── Discord Client ────────────────────────────────────────
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
    ],
    allowedMentions: {
        parse: ['everyone', 'roles', 'users'],
    },
});

let dashboard;
const getDashboardUrl = () => (dashboard ? dashboard.url : '');

const scheduler = createScheduler({ client, settingsStore, getDashboardUrl });
dashboard = createDashboard({ client, settingsStore, scheduler, profileManager });

// ─── Wire up per-server profile syncing & commands ─────────
profileManager.setupServerProfiles(client);
setupCommands({
    client,
    settingsStore,
    scheduler,
    profileManager,
    getDashboardUrl,
});

// Log & welcome new servers with the info + /panel + web dashboard link
client.on(Events.GuildCreate, async (guild) => {
    console.log(`➕ تم انضمام البوت إلى سيرفر جديد: ${guild.name} (${guild.id}) | Owner: ${guild.ownerId}`);
    try {
        const ch = guild.systemChannel;
        if (ch && ch.permissionsFor?.(guild.members.me)?.has('SendMessages')) {
            const embed = buildInfoEmbed(client, guild, getDashboardUrl());
            embed.setTitle(`🕌 شكراً لإضافة ${APP_NAME}!`);
            const components = buildDashboardButtons(client.user?.id, guild.id, getDashboardUrl());
            await ch.send({ embeds: [embed], components });
        }
    } catch {
        // Ignore if server restricts sending to systemChannel
    }
});

// ─── Bot Ready ─────────────────────────────────────────────
client.once(Events.ClientReady, async () => {
    console.log(`\n🤖 تم تسجيل الدخول: ${client.user.tag} (${APP_NAME} — ${CREDIT_TEXT})`);
    console.log(`🌐 عدد السيرفرات: ${client.guilds.cache.size}`);

    // Auto-detect Bot Owner ID(s) from Discord Developer Portal Application / Team
    try {
        const app = await client.application?.fetch();
        const detected = [];
        if (app?.owner) {
            if (app.owner.id && !app.owner.members) {
                detected.push(app.owner.id);
            } else if (app.owner.members) {
                if (app.owner.ownerId) detected.push(app.owner.ownerId);
                for (const m of app.owner.members.values()) {
                    if (m.user?.id) detected.push(m.user.id);
                }
            }
        }
        if (detected.length) {
            dashboard.addOwnerIds(detected);
            console.log(`👑 تم التعرف تلقائياً على مالك البوت: ${detected.join(', ')}`);
        }
    } catch (err) {
        console.warn('⚠️ تعذر قراءة مالك التطبيق تلقائياً:', err.message);
    }

    const hostLabel = getDashboardUrl().replace(/^https?:\/\//i, '');
    client.user.setPresence({
        activities: [{
            name: `/panel • ${hostLabel || CREDIT_TEXT}`,
            type: ActivityType.Watching,
        }],
        status: 'online',
    });

    settingsStore.migrateFromEnv(client, process.env);

    await registerCommands(TOKEN, client.user.id);
    scheduler.start();
});

// ─── Start Dashboard & Login ───────────────────────────────
(async () => {
    await dashboard.start();
    await client.login(TOKEN);
})();
