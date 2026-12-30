// أيقونة وبانر البوت لكل سيرفر = أيقونة وبانر السيرفر نفسه
// Gives the bot a per-server avatar and banner copied from that server.
const fs = require('fs');
const path = require('path');
const { Events, Routes } = require('discord.js');

// Remembers what was applied, so restarts don't re-upload (Discord rate-limits profile changes)
const CACHE_FILE = path.join(__dirname, 'server-profiles.json');

function loadCache() {
    try { return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); }
    catch { return {}; }
}

function saveCache(cache) {
    try { fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2)); }
    catch (err) { console.error('⚠️ تعذر حفظ server-profiles.json:', err.message); }
}

// Downloads an image and converts it to the data URI format Discord expects
async function toDataURI(url) {
    if (!url) return null; // null = use the bot's normal avatar / banner
    const res = await fetch(url);
    if (!res.ok) throw new Error(`image download failed (${res.status})`);
    const type = res.headers.get('content-type');
    const data = Buffer.from(await res.arrayBuffer()).toString('base64');
    return `data:${type};base64,${data}`;
}

async function applyServerProfile(guild) {
    const cache = loadCache();
    const key = `${guild.icon}:${guild.banner}`;
    // A server never seen before with no icon and no banner has nothing to change
    if (cache[guild.id] === key || (!cache[guild.id] && !guild.icon && !guild.banner)) return;

    try {
        const avatar = await toDataURI(guild.iconURL({ extension: 'png', size: 1024 }));
        const banner = await toDataURI(guild.bannerURL({ extension: 'png', size: 1024 }));

        await guild.client.rest.patch(Routes.guildMember(guild.id, '@me'), {
            body: { avatar, banner },
        });

        const fresh = loadCache(); // reload: another server may have saved meanwhile
        fresh[guild.id] = key;
        saveCache(fresh);
        console.log(`🖼️ تم تحديث أيقونة وبانر البوت في: ${guild.name}`);
    } catch (err) {
        console.error(`❌ تعذر تحديث صورة البوت في ${guild.name}:`, err.message);
    }
}

function setupServerProfiles(client) {
    // Servers the bot is already in (also catches changes made while it was offline)
    client.once(Events.ClientReady, async () => {
        for (const guild of client.guilds.cache.values()) {
            await applyServerProfile(guild);
        }
    });

    // Bot joins a new server
    client.on(Events.GuildCreate, applyServerProfile);

    // Server changes its icon or banner
    client.on(Events.GuildUpdate, (oldGuild, newGuild) => {
        if (oldGuild.icon !== newGuild.icon || oldGuild.banner !== newGuild.banner) {
            applyServerProfile(newGuild);
        }
    });
}

module.exports = { setupServerProfiles };
