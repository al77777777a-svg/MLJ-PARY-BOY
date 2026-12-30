// ─── Shared constants, options, presets, and validation ─────
const { ChannelType } = require('discord.js');

const APP_NAME_AR = 'وقت الصلاة';
const APP_NAME_EN = 'Prayer Time';
const APP_NAME = 'وقت الصلاة | Prayer Time';
const CREDIT_TEXT = 'Made by MsTe';

const PRAYERS = {
    Fajr:    { ar: 'الفجر',   en: 'Fajr',    emoji: '🌅' },
    Dhuhr:   { ar: 'الظهر',   en: 'Dhuhr',   emoji: '☀️'  },
    Asr:     { ar: 'العصر',   en: 'Asr',     emoji: '🌤️'  },
    Maghrib: { ar: 'المغرب',  en: 'Maghrib', emoji: '🌇' },
    Isha:    { ar: 'العشاء',  en: 'Isha',    emoji: '🌙' },
};

const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// Unique visual theme (color + photorealistic mosque banner + concise line) for each prayer
const PRAYER_THEMES = Object.freeze({
    Fajr:    { color: '#60a5fa', banner: 'banner-dawn.jpg',     quoteAr: 'الصلاة خير من النوم 🌅',               quoteEn: 'Prayer is better than sleep.' },
    Dhuhr:   { color: '#fbbf24', banner: 'banner-day.jpg',      quoteAr: 'أرحنا بها يا بلال ☀️',                 quoteEn: 'Find peace in prayer.' },
    Asr:     { color: '#fb923c', banner: 'banner-asr.jpg',      quoteAr: 'حافظوا على الصلاة الوسطى 🌤️',          quoteEn: 'Guard the middle prayer.' },
    Maghrib: { color: '#f472b6', banner: 'banner-maghrib.jpg',  quoteAr: 'تقبّل الله طاعتكم 🌇',                 quoteEn: 'May Allah accept your prayers.' },
    Isha:    { color: '#a78bfa', banner: 'banner-twilight.jpg', quoteAr: 'نورٌ في الدنيا والآخرة 🌙',            quoteEn: 'Light in this world and the next.' },
});

// Complete Aladhan API calculation methods (verified IDs 0-23; 6 is reserved)
const METHODS = [
    { id: '16', label: 'دبي / الإمارات (Dubai)',                        en: 'Dubai / UAE' },
    { id: '8',  label: 'منطقة الخليج (Gulf Region)',                    en: 'Gulf Region' },
    { id: '4',  label: 'أم القرى — مكة (Umm Al-Qura)',                  en: 'Umm Al-Qura, Makkah' },
    { id: '9',  label: 'الكويت (Kuwait)',                               en: 'Kuwait' },
    { id: '10', label: 'قطر (Qatar)',                                   en: 'Qatar' },
    { id: '23', label: 'الأردن — وزارة الأوقاف (Jordan)',               en: 'Jordan Awqaf' },
    { id: '5',  label: 'الهيئة المصرية العامة (Egypt)',                 en: 'Egyptian General Authority' },
    { id: '21', label: 'المغرب (Morocco)',                              en: 'Morocco' },
    { id: '19', label: 'الجزائر (Algeria)',                             en: 'Algeria' },
    { id: '18', label: 'تونس (Tunisia)',                                en: 'Tunisia' },
    { id: '3',  label: 'رابطة العالم الإسلامي (MWL)',                   en: 'Muslim World League' },
    { id: '13', label: 'تركيا — ديانت (Diyanet)',                       en: 'Diyanet, Turkey' },
    { id: '12', label: 'فرنسا — UOIF (France)',                         en: 'UOIF, France' },
    { id: '22', label: 'البرتغال — لشبونة (Lisbon)',                    en: 'Lisbon, Portugal' },
    { id: '14', label: 'روسيا — الإدارة الدينية (Russia)',              en: 'Russia' },
    { id: '2',  label: 'أمريكا الشمالية — ISNA (North America)',        en: 'ISNA, North America' },
    { id: '15', label: 'لجنة رؤية الهلال العالمية (Moonsighting)',      en: 'Moonsighting Committee' },
    { id: '1',  label: 'كراتشي (Karachi)',                              en: 'Karachi (South Asia)' },
    { id: '17', label: 'ماليزيا — JAKIM (Malaysia)',                    en: 'JAKIM, Malaysia' },
    { id: '20', label: 'إندونيسيا — KEMENAG (Indonesia)',               en: 'KEMENAG, Indonesia' },
    { id: '11', label: 'سنغافورة — MUIS (Singapore)',                   en: 'MUIS, Singapore' },
    { id: '7',  label: 'طهران — معهد الجيوفيزياء (Tehran)',             en: 'University of Tehran' },
    { id: '0',  label: 'الجعفري (Jafari / Ithna-Ashari)',               en: 'Shia Ithna-Ashari' },
];

const METHOD_IDS = new Set(METHODS.map((m) => m.id));
const SCHOOLS = new Set(['0', '1']); // 0 = Standard (Shafi/Maliki/Hanbali), 1 = Hanafi
const LANGS = new Set(['ar', 'en']);
const PROFILE_MODES = new Set(['server', 'logo', 'default', 'custom']);
const THUMB_MODES = new Set(['server', 'logo', 'custom', 'none']);
const EMBED_STYLES = new Set(['luxury', 'detailed', 'minimal', 'classic']);
const BANNER_PRESET_MODES = new Set(['auto', 'twilight', 'dawn', 'day', 'asr', 'maghrib', 'ramadan', 'custom', 'none']);

const EMBED_PRESETS = [
    { id: 'emerald', name: 'زمردي ملكي',   color: '#1f9d6b' },
    { id: 'gold',    name: 'ذهبي فخم',     color: '#e5bf52' },
    { id: 'sapphire', name: 'أزرق فجري',   color: '#38bdf8' },
    { id: 'amber',   name: 'غروب دافئ',    color: '#f59e0b' },
    { id: 'purple',  name: 'ليلي هادئ',    color: '#8b5cf6' },
    { id: 'bronze',  name: 'بني تراثي',    color: '#8d6e63' },
];

const DEFAULT_OFFSETS = Object.freeze({
    Fajr: 0,
    Dhuhr: 0,
    Asr: 0,
    Maghrib: 0,
    Isha: 0,
});

const DEFAULT_SETTINGS = Object.freeze({
    // Channel & schedule
    channelId: '',
    city: 'Abu Dhabi',
    country: 'AE',
    method: '16',
    school: '0',             // '0' Standard | '1' Hanafi
    lang: 'ar',              // 'ar' | 'en'
    mention: 'none',         // 'none' | 'everyone' | 'here' | '<roleId>'
    prayers: [...PRAYER_ORDER],
    offsets: { ...DEFAULT_OFFSETS },
    preReminder: true,
    preMinutes: 10,
    adhan: true,
    adhanAudio: true,
    afterPrayer: true,
    afterMinutes: 25,
    morning: true,
    morningDelay: 27,
    evening: true,
    eveningDelay: 27,
    fridayKahf: true,        // Friday Surah Al-Kahf reminder at 09:00 local time
    dailySchedule: false,    // Daily full prayer table auto-post
    dailyScheduleTime: '00:05',
    ramadanMode: true,       // Auto-switches in Hijri month 9: Imsak, Suhoor reminder, Iftar dua
    suhoorMinutes: 30,       // Minutes before Fajr for Suhoor reminder in Ramadan
    autoOccasions: true,     // Auto-greetings for Ramadan, Eid, Arafah, Ashura, Hijri New Year
    whiteDaysReminder: false,// 13, 14, 15 Hijri fasting reminder
    monThuFasting: false,    // Sunnah Mon/Thu fasting reminder

    // Voice Adhan & Live Prayer Clock Channel
    voiceChannelId: '',      // Optional voice channel where bot joins to play adhan.mp3
    voiceAdhan: false,
    statusChannelId: '',     // Optional voice channel renamed automatically e.g. "🕌 العصر • 15:25"

    // Full embed customization
    embedStyle: 'luxury',    // 'luxury' | 'detailed' | 'minimal' | 'classic'
    embedBannerMode: 'auto', // 'auto' (unique banner per prayer!) | 'twilight' | 'dawn' | 'day' | 'asr' | 'maghrib' | 'ramadan' | 'custom' | 'none'
    autoPrayerTheme: true,   // Unique color + quote per prayer (Fajr/Dhuhr/Asr/Maghrib/Isha)
    embedColor: '#e5bf52',
    embedAuthor: '',
    adhanTitle: 'حـان الآن موعد صلاة {prayer} {emoji}',
    customMessage: '',
    embedFooter: '',
    showHijriDate: true,
    showSunrise: true,
    showCountdown: true,
    showTimestamp: true,
    showDashboardButton: true,
    thumbnailMode: 'logo',   // 'server' | 'logo' | 'custom' | 'none'
    thumbnailUrl: '',
    imageUrl: '',

    // Full per-server bot profile customization
    copyProfile: true,       // legacy alias kept in sync
    avatarMode: 'server',    // 'server' | 'logo' | 'default' | 'custom'
    customAvatarUrl: '',
    bannerMode: 'server',    // 'server' | 'logo' | 'default' | 'custom'
    customBannerUrl: '',
    botNickname: '',
    botBio: '',
});

const SENDABLE_CHANNEL_TYPES = new Set([
    ChannelType.GuildText,
    ChannelType.GuildAnnouncement,
]);

const VOICE_CHANNEL_TYPES = new Set([
    ChannelType.GuildVoice,
    ChannelType.GuildStageVoice,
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

function hexToInt(hex, fallback = 0x1F8A5B) {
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
    if (clean.toLowerCase().includes('mste')) return clean;
    return `${clean} • ${CREDIT_TEXT}`;
}

function normalizeOffsets(inputOffsets, fallbackOffsets = DEFAULT_OFFSETS) {
    const out = { ...DEFAULT_OFFSETS, ...(fallbackOffsets || {}) };
    if (!inputOffsets || typeof inputOffsets !== 'object') return out;
    for (const p of PRAYER_ORDER) {
        if (p in inputOffsets) {
            out[p] = clampInt(inputOffsets[p], 0, -30, 30);
        }
    }
    return out;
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
        offsets: normalizeOffsets(current.offsets),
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

    if ('school' in input) {
        const school = String(input.school ?? '0').trim();
        if (!SCHOOLS.has(school)) {
            errors.push('المذهب غير صالح (0 = قياسي، 1 = حنفي)');
        } else {
            next.school = school;
        }
    }

    if ('lang' in input) {
        const lang = String(input.lang ?? 'ar').trim().toLowerCase();
        if (!LANGS.has(lang)) {
            errors.push('اللغة غير مدعومة (ar / en)');
        } else {
            next.lang = lang;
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

    if ('offsets' in input) {
        if (!input.offsets || typeof input.offsets !== 'object' || Array.isArray(input.offsets)) {
            errors.push('قيم تعديل الدقائق غير صالحة');
        } else {
            for (const p of PRAYER_ORDER) {
                if (p in input.offsets) {
                    const n = Number(input.offsets[p]);
                    if (!Number.isFinite(n) || n < -30 || n > 30) {
                        errors.push(`تعديل دقائق ${PRAYERS[p].ar} يجب أن يكون بين -30 و +30`);
                    } else {
                        next.offsets[p] = clampInt(n, 0, -30, 30);
                    }
                }
            }
        }
    }

    for (const vcField of ['voiceChannelId', 'statusChannelId']) {
        if (vcField in input) {
            const ch = input[vcField] ? String(input[vcField]).trim() : '';
            if (!ch) {
                next[vcField] = '';
            } else if (!isSnowflake(ch)) {
                errors.push('قناة صوتية غير صالحة');
            } else if (guild) {
                const found = guild.channels?.cache?.get(ch);
                if (!found || !VOICE_CHANNEL_TYPES.has(found.type)) {
                    errors.push('القناة الصوتية غير موجودة في هذا السيرفر');
                } else {
                    next[vcField] = ch;
                }
            } else {
                next[vcField] = ch;
            }
        }
    }

    for (const key of [
        'preReminder', 'adhan', 'adhanAudio', 'afterPrayer', 'morning', 'evening',
        'fridayKahf', 'dailySchedule', 'ramadanMode', 'autoOccasions',
        'whiteDaysReminder', 'monThuFasting', 'voiceAdhan', 'autoPrayerTheme',
        'showHijriDate', 'showSunrise', 'showCountdown',
        'showTimestamp', 'showDashboardButton',
    ]) {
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

    const intRanges = [
        ['preMinutes', 10, 1, 60, 'دقائق التذكير قبل الأذان يجب أن تكون بين 1 و 60'],
        ['afterMinutes', 25, 1, 120, 'دقائق أذكار ما بعد الصلاة يجب أن تكون بين 1 و 120'],
        ['morningDelay', 27, 1, 180, 'دقائق أذكار الصباح بعد الفجر يجب أن تكون بين 1 و 180'],
        ['eveningDelay', 27, 1, 180, 'دقائق أذكار المساء بعد العصر يجب أن تكون بين 1 و 180'],
        ['suhoorMinutes', 30, 5, 90, 'دقائق تذكير السحور يجب أن تكون بين 5 و 90'],
    ];
    for (const [key, fallback, min, max, errMsg] of intRanges) {
        if (key in input) {
            const raw = Number(input[key]);
            if (!Number.isFinite(raw) || raw < min || raw > max) {
                errors.push(errMsg);
            } else {
                next[key] = clampInt(raw, fallback, min, max);
            }
        }
    }

    // ── Daily Schedule Time (HH:MM) ──
    if ('dailyScheduleTime' in input) {
        const tm = String(input.dailyScheduleTime ?? '').trim();
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(tm)) {
            errors.push('وقت الجدول اليومي يجب أن يكون بصيغة HH:MM مثل 00:05 أو 05:00');
        } else {
            next.dailyScheduleTime = tm;
        }
    }

    // ── Embed Style & Dynamic Banner Mode ──
    if ('embedStyle' in input) {
        const st = String(input.embedStyle ?? '').trim();
        if (!EMBED_STYLES.has(st)) {
            errors.push('نمط الإيمبد غير صالح (luxury / detailed / minimal / classic)');
        } else {
            next.embedStyle = st;
        }
    }

    if ('embedBannerMode' in input) {
        const bm = String(input.embedBannerMode ?? '').trim();
        if (!BANNER_PRESET_MODES.has(bm)) {
            errors.push('وضع بانر الإيمبد غير صالح');
        } else {
            next.embedBannerMode = bm;
        }
    }

    // ── Embed Customization ──
    if ('embedColor' in input) {
        const color = String(input.embedColor ?? '').trim();
        if (!isValidHexColor(color)) {
            errors.push('لون الإيمبد يجب أن يكون بصيغة Hex مثل #1f8a5b');
        } else {
            next.embedColor = color.toLowerCase();
        }
    }

    if ('embedAuthor' in input) {
        const a = String(input.embedAuthor ?? '').trim();
        if (a.length > 100) {
            errors.push('نص الترويسة (Author) يجب ألا يتجاوز 100 حرف');
        } else {
            next.embedAuthor = a;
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
        if (m.length > 500) {
            errors.push('الرسالة الإضافية يجب ألا تتجاوز 500 حرف');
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
            errors.push('وضع الأيقونة غير صالح (server / logo / default / custom)');
        } else {
            next.avatarMode = mode;
        }
    }

    if (explicitBannerMode) {
        const mode = String(input.bannerMode ?? '').trim();
        if (!PROFILE_MODES.has(mode)) {
            errors.push('وضع البانر غير صالح (server / logo / default / custom)');
        } else {
            next.bannerMode = mode;
        }
    }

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
    APP_NAME,
    APP_NAME_AR,
    APP_NAME_EN,
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
    PRAYER_THEMES,
    METHODS,
    METHOD_IDS,
    EMBED_PRESETS,
    DEFAULT_OFFSETS,
    DEFAULT_SETTINGS,
    SENDABLE_CHANNEL_TYPES,
    VOICE_CHANNEL_TYPES,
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
    normalizeOffsets,
    sanitizeSettings,
};
