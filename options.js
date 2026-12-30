// ─── Shared constants, options, and validation ──────────────
const { ChannelType } = require('discord.js');

const CREDIT_TEXT = 'Made by Misty';

const PRAYERS = {
    Fajr:    { ar: 'الفجر',   en: 'Fajr',    emoji: '🌅' },
    Dhuhr:   { ar: 'الظهر',   en: 'Dhuhr',   emoji: '☀️'  },
    Asr:     { ar: 'العصر',   en: 'Asr',     emoji: '🌤️'  },
    Maghrib: { ar: 'المغرب',  en: 'Maghrib', emoji: '🌇' },
    Isha:    { ar: 'العشاء',  en: 'Isha',    emoji: '🌙' },
};

const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const METHODS = [
    { id: '16', label: 'دبي / الإمارات (Dubai)',           en: 'Dubai / UAE' },
    { id: '8',  label: 'منطقة الخليج (Gulf Region)',       en: 'Gulf Region' },
    { id: '4',  label: 'أم القرى — مكة (Umm Al-Qura)',     en: 'Umm Al-Qura, Makkah' },
    { id: '3',  label: 'رابطة العالم الإسلامي (MWL)',      en: 'Muslim World League' },
    { id: '5',  label: 'الهيئة المصرية العامة (Egypt)',    en: 'Egyptian General Authority' },
    { id: '9',  label: 'الكويت (Kuwait)',                  en: 'Kuwait' },
    { id: '10', label: 'قطر (Qatar)',                      en: 'Qatar' },
    { id: '1',  label: 'كراتشي (Karachi)',                 en: 'University of Islamic Sciences, Karachi' },
    { id: '2',  label: 'أمريكا الشمالية (ISNA)',           en: 'Islamic Society of North America' },
    { id: '13', label: 'تركيا (Diyanet)',                  en: 'Diyanet, Turkey' },
    { id: '12', label: 'فرنسا (UOIF)',                     en: 'UOIF, France' },
    { id: '11', label: 'سنغافورة (MUIS)',                  en: 'Majlis Ugama Islam Singapura' },
];

const METHOD_IDS = new Set(METHODS.map((m) => m.id));
const PROFILE_MODES = new Set(['server', 'default', 'custom']);
const THUMB_MODES = new Set(['server', 'custom', 'none']);

const DEFAULT_SETTINGS = Object.freeze({
    // Channel & schedule
    channelId: '',
    city: 'Abu Dhabi',
    country: 'AE',
    method: '16',
    mention: 'none', // 'none' | 'everyone' | 'here' | '<roleId>'
    prayers: [...PRAYER_ORDER],
    preReminder: true,
    preMinutes: 10,
    adhan: true,
    adhanAudio: true,
    afterPrayer: true,
    afterMinutes: 25,
    morning: true,
    evening: true,

    // Full embed customization
    embedColor: '#5d4037',
    adhanTitle: 'حان الآن موعد صلاة {prayer} {emoji}',
    customMessage: '',
    embedFooter: '',
    thumbnailMode: 'server', // 'server' | 'custom' | 'none'
    thumbnailUrl: '',
    imageUrl: '',

    // Full per-server bot profile customization
    copyProfile: true,       // legacy alias kept in sync (true when avatarMode==='server' || bannerMode==='server')
    avatarMode: 'server',    // 'server' | 'default' | 'custom'
    customAvatarUrl: '',
    bannerMode: 'server',    // 'server' | 'default' | 'custom'
    customBannerUrl: '',
    botNickname: '',         // empty = default bot username
    botBio: '',              // optional guild member bio
});

const SENDABLE_CHANNEL_TYPES = new Set([
    ChannelType.GuildText,
    ChannelType.GuildAnnouncement,
]);

function isSnowflake(str) {
    return typeof str === 'string' && /^\d{17,20}$/.test(str);
}

function isValidHttpUrl(str) {
    if (!str) return true;
    try {
        const u = new URL(str);
        return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
        return false;
    }
}

function isValidHexColor(str) {
    return typeof str === 'string' && /^#[0-9a-fA-F]{6}$/.test(str.trim());
}

function hexToInt(hex, fallback = 0x5D4037) {
    if (!isValidHexColor(hex)) return fallback;
    return parseInt(hex.trim().slice(1), 16);
}

function clampInt(val, fallback, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
}

function parseMentionFromEnv(raw) {
    if (!raw) return 'none';
    const v = String(raw).trim();
    if (!v || v.toLowerCase() === 'none') return 'none';
    if (v === '@everyone' || v === 'everyone') return 'everyone';
    if (v === '@here' || v === 'here') return 'here';
    const roleMatch = v.match(/^<@&(\d{17,20})>$/);
    if (roleMatch) return roleMatch[1];
    if (isSnowflake(v)) return v;
    return 'none';
}

function formatMention(mention) {
    if (!mention || mention === 'none') return { content: undefined, allowedMentions: { parse: [] } };
    if (mention === 'everyone') return { content: '@everyone', allowedMentions: { parse: ['everyone'] } };
    if (mention === 'here') return { content: '@here', allowedMentions: { parse: ['everyone'] } };
    if (isSnowflake(mention)) return { content: `<@&${mention}>`, allowedMentions: { roles: [mention] } };
    return { content: undefined, allowedMentions: { parse: [] } };
}

function describeMention(mention) {
    if (!mention || mention === 'none') return 'بدون منشن';
    if (mention === 'everyone') return '@everyone';
    if (mention === 'here') return '@here';
    if (isSnowflake(mention)) return `<@&${mention}>`;
    return 'بدون منشن';
}

function getMethodLabel(id) {
    return METHODS.find((m) => m.id === String(id))?.label || String(id);
}

function applyTemplate(template, vars) {
    return String(template || '')
        .replace(/\{prayer\}/g, vars.prayer ?? '')
        .replace(/\{emoji\}/g, vars.emoji ?? '')
        .replace(/\{time\}/g, vars.time ?? '')
        .replace(/\{next\}/g, vars.next ?? '')
        .replace(/\{nextTime\}/g, vars.nextTime ?? '')
        .replace(/\{city\}/g, vars.city ?? '')
        .replace(/\{country\}/g, vars.country ?? '');
}

function buildFooterText(customFooter) {
    const clean = String(customFooter || '').trim();
    if (!clean) return CREDIT_TEXT;
    if (clean.toLowerCase().includes('misty')) return clean;
    return `${clean} • ${CREDIT_TEXT}`;
}

/**
 * Validates and merges a partial settings update against current settings.
 * Pass `guild` whenever available to verify channelId and role mentions belong to that server.
 */
function sanitizeSettings(input, current = DEFAULT_SETTINGS, guild = null) {
    const next = {
        ...DEFAULT_SETTINGS,
        ...current,
        prayers: Array.isArray(current.prayers) ? [...current.prayers] : [...PRAYER_ORDER],
    };

    if (!input || typeof input !== 'object') {
        return { settings: next, errors: [] };
    }

    const errors = [];

    if ('channelId' in input) {
        const ch = input.channelId ? String(input.channelId).trim() : '';
        if (!ch) {
            next.channelId = '';
        } else if (!isSnowflake(ch)) {
            errors.push('قناة غير صالحة (Invalid channel ID)');
        } else if (guild) {
            const found = guild.channels?.cache?.get(ch);
            if (!found || !SENDABLE_CHANNEL_TYPES.has(found.type)) {
                errors.push('القناة غير موجودة أو لا يمكن الإرسال فيها (Channel not found or not text)');
            } else {
                next.channelId = ch;
            }
        } else {
            next.channelId = ch;
        }
    }

    if ('city' in input) {
        const city = String(input.city ?? '').trim();
        if (!city || city.length > 80) {
            errors.push('اسم المدينة غير صالح (City must be 1-80 characters)');
        } else {
            next.city = city;
        }
    }

    if ('country' in input) {
        const country = String(input.country ?? '').trim().toUpperCase();
        if (!/^[A-Z]{2}$/.test(country)) {
            errors.push('رمز الدولة يجب أن يكون حرفين مثل AE أو SA (2-letter ISO code)');
        } else {
            next.country = country;
        }
    }

    if ('method' in input) {
        const method = String(input.method ?? '').trim();
        if (!METHOD_IDS.has(method)) {
            errors.push('طريقة الحساب غير مدعومة (Unsupported calculation method)');
        } else {
            next.method = method;
        }
    }

    if ('mention' in input) {
        const mention = String(input.mention ?? 'none').trim();
        if (mention === 'none' || mention === 'everyone' || mention === 'here') {
            next.mention = mention;
        } else if (isSnowflake(mention)) {
            if (guild && guild.roles?.cache && !guild.roles.cache.has(mention)) {
                errors.push('الرتبة المحددة غير موجودة في هذا السيرفر (Role not found)');
            } else {
                next.mention = mention;
            }
        } else {
            errors.push('خيار المنشن غير صالح (Invalid mention option)');
        }
    }

    if ('prayers' in input) {
        if (!Array.isArray(input.prayers)) {
            errors.push('قائمة الصلوات غير صالحة (Invalid prayers list)');
        } else {
            next.prayers = PRAYER_ORDER.filter((p) => input.prayers.includes(p));
        }
    }

    for (const key of ['preReminder', 'adhan', 'adhanAudio', 'afterPrayer', 'morning', 'evening']) {
        if (key in input) {
            if (typeof input[key] === 'boolean') {
                next[key] = input[key];
            } else if (input[key] === 'true' || input[key] === 'false') {
                next[key] = input[key] === 'true';
            } else {
                errors.push(`قيمة غير صالحة للخيار ${key}`);
            }
        }
    }

    if ('preMinutes' in input) {
        const raw = Number(input.preMinutes);
        if (!Number.isFinite(raw) || raw < 1 || raw > 60) {
            errors.push('دقائق التذكير قبل الأذان يجب أن تكون بين 1 و 60');
        } else {
            next.preMinutes = clampInt(raw, 10, 1, 60);
        }
    }

    if ('afterMinutes' in input) {
        const raw = Number(input.afterMinutes);
        if (!Number.isFinite(raw) || raw < 1 || raw > 120) {
            errors.push('دقائق أذكار ما بعد الصلاة يجب أن تكون بين 1 و 120');
        } else {
            next.afterMinutes = clampInt(raw, 25, 1, 120);
        }
    }

    // ── Embed Customization ──
    if ('embedColor' in input) {
        const color = String(input.embedColor ?? '').trim();
        if (!isValidHexColor(color)) {
            errors.push('لون الإيمبد يجب أن يكون بصيغة Hex مثل #5d4037');
        } else {
            next.embedColor = color.toLowerCase();
        }
    }

    if ('adhanTitle' in input) {
        const t = String(input.adhanTitle ?? '').trim();
        if (t.length > 200) {
            errors.push('عنوان الأذان يجب ألا يتجاوز 200 حرف');
        } else {
            next.adhanTitle = t || DEFAULT_SETTINGS.adhanTitle;
        }
    }

    if ('customMessage' in input) {
        const m = String(input.customMessage ?? '').trim();
        if (m.length > 400) {
            errors.push('الرسالة الإضافية يجب ألا تتجاوز 400 حرف');
        } else {
            next.customMessage = m;
        }
    }

    if ('embedFooter' in input) {
        const f = String(input.embedFooter ?? '').trim();
        if (f.length > 120) {
            errors.push('نص التذييل (Footer) يجب ألا يتجاوز 120 حرف');
        } else {
            next.embedFooter = f;
        }
    }

    if ('thumbnailMode' in input) {
        const mode = String(input.thumbnailMode ?? '').trim();
        if (!THUMB_MODES.has(mode)) {
            errors.push('وضع الصورة المصغّرة غير صالح');
        } else {
            next.thumbnailMode = mode;
        }
    }

    for (const urlField of ['imageUrl', 'thumbnailUrl', 'customAvatarUrl', 'customBannerUrl']) {
        if (urlField in input) {
            const url = String(input[urlField] ?? '').trim();
            if (url.length > 500 || !isValidHttpUrl(url)) {
                errors.push(`الرابط في ${urlField} يجب أن يبدأ بـ https:// أو http:// (أو يُترك فارغاً)`);
            } else {
                next[urlField] = url;
            }
        }
    }

    // ── Bot Profile Customization ──
    const explicitAvatarMode = 'avatarMode' in input;
    const explicitBannerMode = 'bannerMode' in input;

    if (explicitAvatarMode) {
        const mode = String(input.avatarMode ?? '').trim();
        if (!PROFILE_MODES.has(mode)) {
            errors.push('وضع الأيقونة غير صالح (server / default / custom)');
        } else {
            next.avatarMode = mode;
        }
    }

    if (explicitBannerMode) {
        const mode = String(input.bannerMode ?? '').trim();
        if (!PROFILE_MODES.has(mode)) {
            errors.push('وضع البانر غير صالح (server / default / custom)');
        } else {
            next.bannerMode = mode;
        }
    }

    // Legacy boolean toggle support (e.g. from /setup copy_profile)
    if ('copyProfile' in input && !explicitAvatarMode && !explicitBannerMode) {
        if (typeof input.copyProfile === 'boolean') {
            next.copyProfile = input.copyProfile;
            next.avatarMode = input.copyProfile ? 'server' : 'default';
            next.bannerMode = input.copyProfile ? 'server' : 'default';
        } else if (input.copyProfile === 'true' || input.copyProfile === 'false') {
            const flag = input.copyProfile === 'true';
            next.copyProfile = flag;
            next.avatarMode = flag ? 'server' : 'default';
            next.bannerMode = flag ? 'server' : 'default';
        } else {
            errors.push('قيمة غير صالحة للخيار copyProfile');
        }
    } else {
        next.copyProfile = next.avatarMode === 'server' || next.bannerMode === 'server';
    }

    if (next.avatarMode === 'custom' && !next.customAvatarUrl) {
        errors.push('يرجى وضع رابط صورة الأيقونة المخصصة أو تغيير الوضع');
    }
    if (next.bannerMode === 'custom' && !next.customBannerUrl) {
        errors.push('يرجى وضع رابط صورة البانر المخصص أو تغيير الوضع');
    }
    if (next.thumbnailMode === 'custom' && !next.thumbnailUrl) {
        errors.push('يرجى وضع رابط الصورة المصغّرة المخصصة أو تغيير الوضع');
    }

    if ('botNickname' in input) {
        const nick = String(input.botNickname ?? '').trim();
        if (nick.length > 32) {
            errors.push('اسم البوت في السيرفر يجب ألا يتجاوز 32 حرفاً');
        } else {
            next.botNickname = nick;
        }
    }

    if ('botBio' in input) {
        const bio = String(input.botBio ?? '').trim();
        if (bio.length > 190) {
            errors.push('نبذة البوت (Bio) يجب ألا تتجاوز 190 حرفاً');
        } else {
            next.botBio = bio;
        }
    }

    return { settings: next, errors };
}

module.exports = {
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
    METHODS,
    METHOD_IDS,
    DEFAULT_SETTINGS,
    SENDABLE_CHANNEL_TYPES,
    isSnowflake,
    isValidHttpUrl,
    isValidHexColor,
    hexToInt,
    parseMentionFromEnv,
    formatMention,
    describeMention,
    getMethodLabel,
    applyTemplate,
    buildFooterText,
    sanitizeSettings,
};
