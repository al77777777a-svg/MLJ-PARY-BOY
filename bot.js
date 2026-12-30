// ╔══════════════════════════════════════════════════════════╗
// ║        MLJ-PARY-BOY — Prayer & Adhkar Discord Bot        ║
// ║                      Made by MsTe                        ║
// ╚══════════════════════════════════════════════════════════╝

require('dotenv').config();
const { Client, GatewayIntentBits, Events } = require('discord.js');
const { APP_NAME, CREDIT_TEXT } = require('./options');
const { createSettingsStore } = require('./settings');
const { createBotConfigStore } = require('./bot-config');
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
let botConfig;
let presenceTimer = null;
let presenceIdx = 0;

const getDashboardUrl = () => (dashboard ? dashboard.url : '');

function restartPresenceLoop() {
    if (presenceTimer) clearInterval(presenceTimer);
    if (!botConfig || !client.user) return;
    botConfig.applyPresence(client, presenceIdx++, getDashboardUrl());
    const ms = Math.max(30, botConfig.get().rotateSeconds || 120) * 1000;
    presenceTimer = setInterval(() => {
        botConfig.applyPresence(client, presenceIdx++, getDashboardUrl());
    }, ms);
    presenceTimer.unref?.();
}

const scheduler = createScheduler({ client, settingsStore, voiceManager, getDashboardUrl });
dashboard = createDashboard({
    client, settingsStore, scheduler, profileManager, voiceManager,
    getBotConfig: () => botConfig,
    onBotConfigChanged: async () => {
        restartPresenceLoop();
        if (botConfig) await botConfig.syncApplicationProfile(client);
    },
});
botConfig = createBotConfigStore(undefined, getDashboardUrl());

profileManager.setupServerProfiles(client);
setupCommands({
    client, settingsStore, scheduler, profileManager, voiceManager,
    botConfig,
    onBotConfigChanged: async () => {
        restartPresenceLoop();
        await botConfig.syncApplicationProfile(client);
    },
    isBotOwner: (uid) => dashboard.isBotOwner(uid),
    getDashboardUrl,
});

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

    // Apply clean Custom Status (NO "Watching"!) & professional About Me description with clickable URL
    restartPresenceLoop();
    if (botConfig.get().autoSyncDescription) {
        await botConfig.syncApplicationProfile(client);
    }

    settingsStore.migrateFromEnv(client, process.env);
    await registerCommands(TOKEN, client.user.id);
    scheduler.start();
});

(async () => {
    await dashboard.start();
    await client.login(TOKEN);
})();
