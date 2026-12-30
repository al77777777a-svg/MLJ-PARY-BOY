// ─── أيقونة وبانر واسم ونبذة البوت لكل سيرفر ────────────────
// Supports: server mirroring (auto fallback for >8MB GIFs), MLJ-PARY-BOY logo/banner,
// custom SSRF-safe URLs, nickname, and optional bio.
const fs = require('fs');
const path = require('path');
const dns = require('dns').promises;
const net = require('net');
const { Events, Routes } = require('discord.js');

const DEFAULT_DATA_DIR = process.env.DATA_DIR || __dirname;
const DEFAULT_CACHE_FILE = path.join(DEFAULT_DATA_DIR, 'server-profiles.json');
const ASSETS_DIR = path.join(__dirname, 'assets');
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB safety limit

function isPrivateIp(ip) {
    if (!ip) return true;
    const lower = ip.toLowerCase();
    if (lower.startsWith('::ffff:')) {
        return isPrivateIp(lower.slice(7));
    }
    const kind = net.isIP(lower);
    if (kind === 4) {
        const parts = lower.split('.').map(Number);
        const [a, b] = parts;
        if (a === 0 || a === 10 || a === 127) return true;
        if (a === 169 && b === 254) return true;
        if (a === 172 && b >= 16 && b <= 31) return true;
        if (a === 192 && b === 168) return true;
        if (a === 100 && b >= 64 && b <= 127) return true;
        if (a >= 224) return true;
        return false;
    }
    if (kind === 6) {
        if (lower === '::' || lower === '::1') return true;
        if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
        if (lower.startsWith('fe80') || lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true;
        return false;
    }
    return true;
}

async function assertPublicHttpUrl(rawUrl) {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') {
        throw new Error('الرابط يجب أن يبدأ بـ https:// أو http://');
    }
    const host = u.hostname.replace(/^\[|\]$/g, '');
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
        throw new Error('غير مسموح بروابط محلية أو داخلية');
    }
    if (net.isIP(host)) {
        if (isPrivateIp(host)) throw new Error('غير مسموح بعناوين IP داخلية');
        return u.toString();
    }
    const records = await dns.lookup(host, { all: true });
    if (!records.length || records.some((r) => isPrivateIp(r.address))) {
        throw new Error('الرابط يشير إلى عنوان داخلي غير مسموح');
    }
    return u.toString();
}

function localAssetToDataURI(filename, mime = 'image/jpeg') {
    const full = path.join(ASSETS_DIR, filename);
    if (!fs.existsSync(full)) return null;
    const buf = fs.readFileSync(full);
    return `data:${mime};base64,${buf.toString('base64')}`;
}

function createServerProfileManager({ settingsStore, cacheFile = DEFAULT_CACHE_FILE } = {}) {
    function loadCache() {
        try {
            const parsed = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch {
            return {};
        }
    }

    function saveCache(cache) {
        try {
            const dir = path.dirname(cacheFile);
            fs.mkdirSync(dir, { recursive: true });
            const tmp = `${cacheFile}.tmp`;
            fs.writeFileSync(tmp, JSON.stringify(cache, null, 2), 'utf8');
            fs.renameSync(tmp, cacheFile);
        } catch (err) {
            console.error('⚠️ تعذر حفظ server-profiles.json:', err.message);
        }
    }

    async function toDataURI(url, { verifyPublic = false } = {}) {
        if (!url) return null;
        const target = verifyPublic ? await assertPublicHttpUrl(url) : url;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10000);
        try {
            const res = await fetch(target, { signal: controller.signal, redirect: 'follow' });
            if (!res.ok) throw new Error(`image download failed (${res.status})`);
            const contentType = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
            if (!contentType.startsWith('image/')) {
                throw new Error(`الملف ليس صورة صالحة (${contentType || 'unknown'})`);
            }
            const lenHeader = Number(res.headers.get('content-length') || 0);
            if (lenHeader > MAX_IMAGE_BYTES) {
                throw new Error('حجم الصورة أكبر من الحد المسموح (8MB)');
            }
            const buf = Buffer.from(await res.arrayBuffer());
            if (buf.length > MAX_IMAGE_BYTES) {
                throw new Error('حجم الصورة أكبر من الحد المسموح (8MB)');
            }
            return `data:${contentType};base64,${buf.toString('base64')}`;
        } finally {
            clearTimeout(timer);
        }
    }

    async function guildImageToDataURI(guild, kind) {
        const hash = kind === 'icon' ? guild.icon : guild.banner;
        if (!hash) return null;
        const getter = kind === 'icon'
            ? (opts) => guild.iconURL(opts)
            : (opts) => guild.bannerURL(opts);
        const isAnimated = hash.startsWith('a_');
        const candidates = isAnimated
            ? [
                { extension: 'gif', size: 1024 },
                { extension: 'gif', size: 512 },
                { extension: 'gif', size: 256 },
                { extension: 'png', size: 512 },
            ]
            : [
                { extension: 'png', size: 1024 },
                { extension: 'png', size: 512 },
            ];

        let lastErr = null;
        for (const opts of candidates) {
            const url = getter(opts);
            if (!url) continue;
            try {
                return await toDataURI(url);
            } catch (err) {
                lastErr = err;
                const msg = String(err.message || '');
                if (!msg.includes('8MB') && !msg.includes('أكبر من الحد')) {
                    throw err;
                }
            }
        }
        throw lastErr || new Error(`failed to load ${kind}`);
    }

    function resolveModes(settings) {
        const avatarMode = settings.avatarMode || (settings.copyProfile === false ? 'default' : 'server');
        const bannerMode = settings.bannerMode || (settings.copyProfile === false ? 'default' : 'server');
        return { avatarMode, bannerMode };
    }

    async function applyServerProfile(guild, { force = false } = {}) {
        if (!guild) return { updated: false, reason: 'missing_guild' };

        const settings = settingsStore ? settingsStore.get(guild.id) : {};
        const { avatarMode, bannerMode } = resolveModes(settings);
        const nick = String(settings.botNickname || '').trim();
        const bio = String(settings.botBio || '').trim();

        const avatarSrc =
            avatarMode === 'custom'
                ? settings.customAvatarUrl || ''
                : avatarMode === 'logo'
                    ? 'brand-logo-v1'
                    : avatarMode === 'server'
                        ? (guild.icon || '')
                        : 'default';

        const bannerSrc =
            bannerMode === 'custom'
                ? settings.customBannerUrl || ''
                : bannerMode === 'logo'
                    ? 'brand-banner-v1'
                    : bannerMode === 'server'
                        ? (guild.banner || '')
                        : 'default';

        const key = JSON.stringify({ avatarMode, avatarSrc, bannerMode, bannerSrc, nick, bio });
        const cache = loadCache();
        const prev = cache[guild.id];

        const isBrandNewEmpty =
            !prev &&
            avatarMode === 'server' &&
            bannerMode === 'server' &&
            !guild.icon &&
            !guild.banner &&
            !nick &&
            !bio;

        if (!force && (prev === key || isBrandNewEmpty)) {
            return { updated: false, reason: 'unchanged' };
        }

        try {
            const body = {};

            if (avatarMode === 'server') {
                body.avatar = await guildImageToDataURI(guild, 'icon');
            } else if (avatarMode === 'logo') {
                body.avatar = localAssetToDataURI('logo.jpg', 'image/jpeg');
            } else if (avatarMode === 'custom') {
                body.avatar = await toDataURI(settings.customAvatarUrl, { verifyPublic: true });
            } else {
                body.avatar = null;
            }

            if (bannerMode === 'server') {
                body.banner = await guildImageToDataURI(guild, 'banner');
            } else if (bannerMode === 'logo') {
                body.banner = localAssetToDataURI('banner.jpg', 'image/jpeg');
            } else if (bannerMode === 'custom') {
                body.banner = await toDataURI(settings.customBannerUrl, { verifyPublic: true });
            } else {
                body.banner = null;
            }

            body.nick = nick || null;
            if (bio) body.bio = bio;

            try {
                await guild.client.rest.patch(Routes.guildMember(guild.id, '@me'), { body });
            } catch (err) {
                if ('bio' in body && String(err.message || '').toLowerCase().includes('bio')) {
                    delete body.bio;
                    await guild.client.rest.patch(Routes.guildMember(guild.id, '@me'), { body });
                } else {
                    throw err;
                }
            }

            const fresh = loadCache();
            fresh[guild.id] = key;
            saveCache(fresh);
            console.log(`🖼️ تم تحديث مظهر البوت في: ${guild.name}`);
            return {
                updated: true,
                hasAvatar: Boolean(body.avatar),
                hasBanner: Boolean(body.banner),
                nick: body.nick,
            };
        } catch (err) {
            console.error(`❌ تعذر تحديث مظهر البوت في ${guild.name}:`, err.message);
            return { updated: false, error: err.message };
        }
    }

    function setupServerProfiles(client) {
        client.once(Events.ClientReady, async () => {
            for (const guild of client.guilds.cache.values()) {
                await applyServerProfile(guild);
            }
        });

        client.on(Events.GuildCreate, (guild) => {
            applyServerProfile(guild);
        });

        client.on(Events.GuildUpdate, (oldGuild, newGuild) => {
            if (oldGuild.icon !== newGuild.icon || oldGuild.banner !== newGuild.banner) {
                applyServerProfile(newGuild);
            }
        });
    }

    return {
        applyServerProfile,
        setupServerProfiles,
        isPrivateIp,
    };
}

module.exports = { createServerProfileManager, isPrivateIp };
