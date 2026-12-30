// ─── Per-server settings storage (settings.json) ────────────
// Supports DATA_DIR env var for Railway persistent Volumes (e.g. DATA_DIR=/data).
const fs = require('fs');
const path = require('path');
const { DEFAULT_SETTINGS, METHOD_IDS, parseMentionFromEnv, isValidHttpUrl, normalizeOffsets } = require('./options');

const DEFAULT_DATA_DIR = process.env.DATA_DIR || __dirname;
const DEFAULT_FILE = path.join(DEFAULT_DATA_DIR, 'settings.json');

function createSettingsStore(filePath = DEFAULT_FILE) {
    let data = {};

    function load() {
        try {
            const raw = fs.readFileSync(filePath, 'utf8');
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                throw new Error('Root value must be a JSON object');
            }
            data = parsed;
        } catch (err) {
            // A damaged file must stop the bot, otherwise the next save would erase every server's settings.
            if (err.code !== 'ENOENT') {
                throw new Error(`settings.json is unreadable: ${err.message}`);
            }
            data = {};
        }
    }

    function save() {
        const dir = path.dirname(filePath);
        fs.mkdirSync(dir, { recursive: true });
        const tmp = `${filePath}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
        fs.renameSync(tmp, filePath);
    }

    load();

    function normalizeRecord(saved) {
        const merged = {
            ...DEFAULT_SETTINGS,
            ...(saved || {}),
            prayers: Array.isArray(saved?.prayers)
                ? [...saved.prayers]
                : [...DEFAULT_SETTINGS.prayers],
            offsets: normalizeOffsets(saved?.offsets, DEFAULT_SETTINGS.offsets),
        };
        // Backward compatibility for older settings.json records that only had copyProfile
        if (!saved?.avatarMode && saved?.copyProfile === false) merged.avatarMode = 'default';
        if (!saved?.bannerMode && saved?.copyProfile === false) merged.bannerMode = 'default';
        merged.copyProfile = merged.avatarMode === 'server' || merged.bannerMode === 'server';
        return merged;
    }

    return {
        filePath,
        has(guildId) {
            return Object.prototype.hasOwnProperty.call(data, guildId);
        },
        get(guildId) {
            return normalizeRecord(data[guildId]);
        },
        set(guildId, nextSettings) {
            const normalized = normalizeRecord(nextSettings);
            data[guildId] = normalized;
            save();
            return normalizeRecord(normalized);
        },
        all() {
            const out = {};
            for (const id of Object.keys(data)) {
                out[id] = this.get(id);
            }
            return out;
        },
        /**
         * Carries over the legacy single-server .env configuration the first time the bot starts.
         */
        migrateFromEnv(client, env = process.env) {
            const channelId = (env.CHANNEL_ID || '').trim();
            if (!channelId) return null;

            const channel = client.channels?.cache?.get(channelId);
            const guildId = channel?.guildId || channel?.guild?.id;
            if (!guildId || this.has(guildId)) return null;

            const envMethod = String(env.CALCULATION_METHOD || DEFAULT_SETTINGS.method).trim();
            const envGif = String(env.GIF_URL || '').trim();
            const envCountry = String(env.COUNTRY || DEFAULT_SETTINGS.country).trim().toUpperCase();

            const migrated = {
                ...DEFAULT_SETTINGS,
                prayers: [...DEFAULT_SETTINGS.prayers],
                channelId,
                city: String(env.CITY || DEFAULT_SETTINGS.city).trim() || DEFAULT_SETTINGS.city,
                country: /^[A-Z]{2}$/.test(envCountry) ? envCountry : DEFAULT_SETTINGS.country,
                method: METHOD_IDS.has(envMethod) ? envMethod : DEFAULT_SETTINGS.method,
                mention: parseMentionFromEnv(env.MENTION),
                imageUrl: isValidHttpUrl(envGif) ? envGif : '',
            };

            this.set(guildId, migrated);
            console.log(`📦 تم نقل إعدادات السيرفر الحالي من .env إلى settings.json (${guildId})`);
            return guildId;
        },
    };
}

module.exports = {
    createSettingsStore,
    DEFAULT_SETTINGS,
};
