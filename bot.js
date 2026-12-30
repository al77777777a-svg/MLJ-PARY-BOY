// ╔══════════════════════════════════════════════════════════╗
// ║   بوت مواقيت الصلاة والأذكار - Prayer & Adhkar Bot       ║
// ║   إعدادات مستقلة لكل سيرفر + أيقونة وبانر تلقائي + لوحة   ║
// ╚══════════════════════════════════════════════════════════╝

require('dotenv').config();
const { Client, GatewayIntentBits, Events } = require('discord.js');
const { createSettingsStore } = require('./settings');
const { createServerProfileManager } = require('./server-profile');
const { createScheduler } = require('./scheduler');
const { registerCommands, setupCommands } = require('./commands');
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

const scheduler = createScheduler({ client, settingsStore });
const dashboard = createDashboard({ client, settingsStore, scheduler, profileManager });

// ─── Wire up per-server profile syncing & commands ─────────
profileManager.setupServerProfiles(client);
setupCommands({
    client,
    settingsStore,
    scheduler,
    profileManager,
    dashboardUrl: dashboard.configured ? dashboard.url : '',
});

// When the bot joins a new server, log it clearly (profile sync runs automatically via setupServerProfiles)
client.on(Events.GuildCreate, (guild) => {
    console.log(`➕ تم انضمام البوت إلى سيرفر جديد: ${guild.name} (${guild.id})`);
});

// ─── Bot Ready ─────────────────────────────────────────────
client.once(Events.ClientReady, async () => {
    console.log(`\n🤖 تم تسجيل الدخول: ${client.user.tag}`);
    console.log(`🌐 عدد السيرفرات: ${client.guilds.cache.size}`);

    // Carry over legacy single-server .env configuration once, without overwriting saved settings
    settingsStore.migrateFromEnv(client, process.env);

    await registerCommands(TOKEN, client.user.id);
    scheduler.start();
});

// ─── Start Dashboard & Login ───────────────────────────────
(async () => {
    await dashboard.start();
    await client.login(TOKEN);
})();
