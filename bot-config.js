// ─── Persisted Global Bot Config (About Me, Custom Status) ─
// Stored in DATA_DIR/bot-config.json (Railway Volume safe).
const fs = require('fs');
const path = require('path');
const { ActivityType } = require('discord.js');
const { APP_NAME, CREDIT_TEXT } = require('./options');

const DEFAULT_DATA_DIR = process.env.DATA_DIR || __dirname;
const DEFAULT_FILE = path.join(DEFAULT_DATA_DIR, 'bot-config.json');

const VALID_STATUS_TYPES = new Set(['custom', 'playing', 'listening', 'competing']);
const VALID_ONLINE_STATES = new Set(['online', 'idle', 'dnd']);

const ACTIVITY_TYPE_MAP = {
    custom: ActivityType.Custom,       // 4 — clean text, NO "Watching" / "Playing"
    playing: ActivityType.Playing,     // 0
    listening: ActivityType.Listening, // 2
    competing: ActivityType.Competing, // 5
};

function buildDefaultDescription(dashboardUrl) {
    const cleanUrl = String(dashboardUrl || '').trim().replace(/\/+$/, '');
    const isRealUrl = /^https?:\/\//i.test(cleanUrl) && !cleanUrl.includes('localhost') && !cleanUrl.includes('mlj-pary-boy');
    const lines = [
        '🕌 بوت وقت الصلاة والأذكار | Prayer Time Bot',
    ];
    if (isRealUrl) lines.push(`🌐 ${cleanUrl}`);
    lines.push(
        '',
        '• 220+ دولة بجميع الإمارات والمناطق',
        '• 5 ثيمات مساجد + رمضان والأعياد',
        '• الأذان الصوتي • ساعة التوقيت • /panel • /tasbih',
        '',
        `${APP_NAME} • ${CREDIT_TEXT} ✨`
    );
    return lines.join('\n').slice(0, 400);
}

function buildDefaultStatusLines() {
    return [
        '🕌 /panel • مواقيت الصلاة والأذكار',
        '🌐 {host}',
        '📿 /tasbih • 220+ دولة • رمضان والأعياد',
        '✨ {guilds} سيرفر • Made by MsTe',
    ];
}

function createBotConfigStore(filePath = DEFAULT_FILE, dashboardUrl = '') {
    const defaults = {
        description: buildDefaultDescription(dashboardUrl),
        tags: ['prayer', 'islamic', 'adhkar', 'ramadan', 'arabic'],
        statusType: 'custom',
        onlineStatus: 'online',
        statusLines: buildDefaultStatusLines(),
        rotateSeconds: 120,
        autoSyncDescription: true,
    };

    let state = { ...defaults, statusLines: [...defaults.statusLines], tags: [...defaults.tags] };

    function load() {
        try {
            const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                state = sanitize(parsed, defaults).config;
                // Auto-migrate legacy branding or old URL from persisted Volume config
                const oldDesc = String(state.description || '');
                const hasLegacyBrand = /mlj|pary/i.test(oldDesc);
                const newHasDiffHost = dashboardUrl && !dashboardUrl.includes('localhost') && !/mlj|pary/i.test(dashboardUrl) && oldDesc.includes('up.railway.app') && !oldDesc.includes(dashboardUrl.replace(/\/+$/, ''));
                if (hasLegacyBrand || newHasDiffHost) {
                    state.description = buildDefaultDescription(dashboardUrl);
                    save();
                }
            }
        } catch (err) {
            if (err.code !== 'ENOENT') {
                console.warn('⚠️ تعذر قراءة bot-config.json:', err.message);
            }
        }
    }

    function save() {
        const dir = path.dirname(filePath);
        fs.mkdirSync(dir, { recursive: true });
        const tmp = `${filePath}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
        fs.renameSync(tmp, filePath);
    }

    function sanitize(input, current = state) {
        const next = {
            ...defaults,
            ...current,
            tags: Array.isArray(current.tags) ? [...current.tags] : [...defaults.tags],
            statusLines: Array.isArray(current.statusLines) ? [...current.statusLines] : [...defaults.statusLines],
        };
        const errors = [];

        if (!input || typeof input !== 'object') return { config: next, errors };

        if ('description' in input) {
            const d = String(input.description ?? '').trim();
            if (!d || d.length > 400) errors.push('الوصف يجب أن يكون بين 1 و 400 حرف');
            else next.description = d;
        }
        if ('statusType' in input) {
            const t = String(input.statusType ?? 'custom').trim().toLowerCase();
            if (!VALID_STATUS_TYPES.has(t)) errors.push('نوع الحالة غير صالح');
            else next.statusType = t;
        }
        if ('onlineStatus' in input) {
            const o = String(input.onlineStatus ?? 'online').trim().toLowerCase();
            if (!VALID_ONLINE_STATES.has(o)) errors.push('حالة الاتصال غير صالحة');
            else next.onlineStatus = o;
        }
        if ('statusLines' in input) {
            const lines = Array.isArray(input.statusLines)
                ? input.statusLines
                : String(input.statusLines ?? '').split('\n');
            const cleaned = lines.map((l) => String(l).trim().slice(0, 128)).filter(Boolean).slice(0, 8);
            if (!cleaned.length) errors.push('أضف سطر حالة واحد على الأقل');
            else next.statusLines = cleaned;
        }
        if ('rotateSeconds' in input) {
            const n = Number(input.rotateSeconds);
            if (!Number.isFinite(n) || n < 30 || n > 3600) errors.push('مدة التبديل يجب أن تكون بين 30 و 3600 ثانية');
            else next.rotateSeconds = Math.round(n);
        }
        if ('autoSyncDescription' in input) {
            next.autoSyncDescription = Boolean(input.autoSyncDescription);
        }
        if ('tags' in input && Array.isArray(input.tags)) {
            next.tags = input.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 5);
        }

        return { config: next, errors };
    }

    function applyPresence(client, lineIndex = 0, url = dashboardUrl) {
        if (!client?.user?.setPresence) return;
        const lines = state.statusLines.length ? state.statusLines : buildDefaultStatusLines();
        const raw = lines[lineIndex % lines.length];
        const cleanUrl = (url || dashboardUrl || '').replace(/\/+$/, '');
        const host = cleanUrl.replace(/^https?:\/\//i, '') || 'Prayer Time';
        const text = raw
            .replace(/\{guilds\}/g, String(client.guilds?.cache?.size ?? 0))
            .replace(/\{url\}/g, cleanUrl)
            .replace(/\{host\}/g, host)
            .slice(0, 128);

        const type = ACTIVITY_TYPE_MAP[state.statusType] ?? ActivityType.Custom;
        const activity = type === ActivityType.Custom
            ? { type, name: 'custom', state: text } // Clean text with NO "Watching" / "Playing"
            : { type, name: text };

        try {
            client.user.setPresence({
                activities: [activity],
                status: state.onlineStatus || 'online',
            });
        } catch (err) {
            console.warn('⚠️ تعذر تحديث الحالة:', err.message);
        }
    }

    async function syncApplicationProfile(client) {
        if (!client?.application?.edit) return { ok: false, reason: 'unavailable' };
        try {
            const payload = { description: state.description };
            if (state.tags?.length) payload.tags = state.tags;
            await client.application.edit(payload);
            console.log('📝 تم تحديث وصف البوت (About Me) مع رابط الموقع بنجاح');
            return { ok: true };
        } catch (err) {
            // Retry with description only in case Discord rejects tags format
            try {
                await client.application.edit({ description: state.description });
                console.log('📝 تم تحديث وصف البوت (About Me) بنجاح');
                return { ok: true };
            } catch (err2) {
                console.warn('⚠️ تعذر تحديث وصف البوت تلقائياً:', err2.message);
                return { ok: false, reason: err2.message };
            }
        }
    }

    load();

    return {
        filePath,
        get: () => ({ ...state, statusLines: [...state.statusLines], tags: [...state.tags] }),
        update(patch) {
            const { config, errors } = sanitize(patch, state);
            if (errors.length) return { ok: false, errors };
            state = config;
            save();
            return { ok: true, config: this.get() };
        },
        applyPresence,
        syncApplicationProfile,
    };
}

module.exports = {
    createBotConfigStore,
    buildDefaultDescription,
    buildDefaultStatusLines,
};
