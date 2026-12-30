// ╔══════════════════════════════════════════════════════════╗
// ║        MLJ-PARY-BOY — Prayer & Adhkar Discord Bot        ║
// ║                      Made by MsTe                        ║
// ╚══════════════════════════════════════════════════════════╝

require('dotenv').config();
const { Client, GatewayIntentBits, Events, ActivityType } = require('discord.js');
const { APP_NAME, CREDIT_TEXT } = require('./options');
const { createSettingsStore } = require('./settings');
const { createServerProfileManager } = require('./server-profile');
const { createVoiceAdhanManager } = require('./voice-adhan');
const { createScheduler } = require('./scheduler');
const { registerCommands, setupCommands, buildInfoEmbed, buildDashboardButtons } = require('./commands');
const { createDashboard } = require('./dashboard');

const TOKEN = (process.env.DISCORD_TOKEN || '').trim();
if (!TOKEN) {
    console.error('❌ يرجى تعبئة DISCORD_TOKEN في ملف .env');
    process.exit(1);
}

const settingsStore = createSettingsStore();
const profileManager = createServerProfileManager({ settingsStore });

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent,
    ],
    allowedMentions: {
        parse: ['everyone', 'roles', 'users'],
    },
});

const voiceManager = createVoiceAdhanManager({ client });
let dashboard;
const getDashboardUrl = () => (dashboard ? dashboard.url : '');

const scheduler = createScheduler({ client, settingsStore, voiceManager, getDashboardUrl });
dashboard = createDashboard({ client, settingsStore, scheduler, profileManager, voiceManager });

profileManager.setupServerProfiles(client);
setupCommands({ client, settingsStore, scheduler, profileManager, voiceManager, getDashboardUrl });

client.on(Events.GuildCreate, async (guild) => {
    console.log(`➕ سيرفر جديد: ${guild.name} (${guild.id})`);
    try {
        const ch = guild.systemChannel;
        if (ch && ch.permissionsFor?.(guild.members.me)?.has('SendMessages')) {
            const embed = buildInfoEmbed(client, guild, getDashboardUrl());
            embed.setTitle(`🕌 شكراً لإضافة ${APP_NAME}!`);
            await ch.send({ embeds: [embed], components: buildDashboardButtons(client.user?.id, guild.id, getDashboardUrl()) });
        }
    } catch {}
});

client.once(Events.ClientReady, async () => {
    console.log(`\n🤖 ${client.user.tag} | ${APP_NAME} — ${CREDIT_TEXT}`);
    console.log(`🌐 السيرفرات: ${client.guilds.cache.size} | الصوت: ${voiceManager.isAvailable() ? 'جاهز ✅' : 'غير مثبت (اختياري)'}`);

    try {
        const app = await client.application?.fetch();
        const detected = [];
        if (app?.owner) {
            if (app.owner.id && !app.owner.members) detected.push(app.owner.id);
            else if (app.owner.members) {
                if (app.owner.ownerId) detected.push(app.owner.ownerId);
                for (const m of app.owner.members.values()) if (m.user?.id) detected.push(m.user.id);
            }
        }
        if (detected.length) {
            dashboard.addOwnerIds(detected);
            console.log(`👑 مالك البوت: ${detected.join(', ')}`);
        }
    } catch (err) {
        console.warn('⚠️ مالك التطبيق:', err.message);
    }

    const hostLabel = getDashboardUrl().replace(/^https?:\/\//i, '');
    client.user.setPresence({
        activities: [{ name: `/panel • ${hostLabel || CREDIT_TEXT}`, type: ActivityType.Watching }],
        status: 'online',
    });

    settingsStore.migrateFromEnv(client, process.env);
    await registerCommands(TOKEN, client.user.id);
    scheduler.start();
});

(async () => {
    await dashboard.start();
    await client.login(TOKEN);
})();
