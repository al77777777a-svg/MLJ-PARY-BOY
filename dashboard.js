// ─── Public Web Dashboard Server (Railway-ready, zero deps) ─
// وقت الصلاة | Prayer Time — Made by MsTe
// Includes Bot Owner Super-Panel (ONLY the bot owner sees all bot servers).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PermissionFlagsBits } = require('discord.js');
const {
    APP_NAME,
    CREDIT_TEXT,
    SENDABLE_CHANNEL_TYPES,
    VOICE_CHANNEL_TYPES,
    isSnowflake,
    sanitizeSettings,
} = require('./options');
const { getUpcomingOccasions, isRamadan, daysUntilHijriDate } = require('./islamic-events');
const { getPrayerData, getCurrentPrayer } = require('./prayer');
const {
    sendPrayerNotification,
    sendDailySchedule,
    sendPostPrayerAdhkar,
    sendFridayKahf,
} = require('./messages');
const { renderHtmlPage } = require('./dashboard-ui');
const { renderLegalPage } = require('./legal-pages');

const ASSETS_DIR = path.join(__dirname, 'assets');
const STATIC_ASSETS = new Map([
    ['/assets/logo.jpg',            { file: 'logo.jpg',            mime: 'image/jpeg' }],
    ['/assets/banner.jpg',          { file: 'banner.jpg',          mime: 'image/jpeg' }],
    ['/assets/banner-twilight.jpg', { file: 'banner-twilight.jpg', mime: 'image/jpeg' }],
    ['/assets/banner-dawn.jpg',     { file: 'banner-dawn.jpg',     mime: 'image/jpeg' }],
    ['/assets/banner-day.jpg',      { file: 'banner-day.jpg',      mime: 'image/jpeg' }],
    ['/assets/banner-asr.jpg',      { file: 'banner-asr.jpg',      mime: 'image/jpeg' }],
    ['/assets/banner-maghrib.jpg',  { file: 'banner-maghrib.jpg',  mime: 'image/jpeg' }],
    ['/assets/banner-ramadan.jpg',  { file: 'banner-ramadan.jpg',  mime: 'image/jpeg' }],
    ['/favicon.ico',                { file: 'logo.jpg',            mime: 'image/jpeg' }],
]);

const SESSION_COOKIE = 'pb_session';
const STATE_COOKIE = 'pb_oauth_state';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 24 * 1024;
const TEST_COOLDOWN_MS = 8 * 1000;

const PERM_ADMIN = 0x8n;
const PERM_MANAGE_GUILD = 0x20n;

function parseCookies(header) {
    const out = {};
    if (!header) return out;
    for (const part of header.split(';')) {
        const idx = part.indexOf('=');
        if (idx === -1) continue;
        const k = part.slice(0, idx).trim();
        const v = part.slice(idx + 1).trim();
        try { out[k] = decodeURIComponent(v); } catch { out[k] = v; }
    }
    return out;
}

function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const ba = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ba.length !== bb.length) return false;
    return crypto.timingSafeEqual(ba, bb);
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        req.on('data', (chunk) => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
                reject(Object.assign(new Error('Payload too large'), { status: 413 }));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            if (!chunks.length) return resolve({});
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
            } catch {
                reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
            }
        });
        req.on('error', reject);
    });
}

function setSecurityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' https: http: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    );
}

function sendJson(res, status, data, extraHeaders = {}) {
    setSecurityHeaders(res);
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...extraHeaders,
    });
    res.end(JSON.stringify(data));
}

function sendHtml(res, status, html, extraHeaders = {}) {
    setSecurityHeaders(res);
    res.writeHead(status, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        ...extraHeaders,
    });
    res.end(html);
}

function redirect(res, location, cookies = []) {
    setSecurityHeaders(res);
    const headers = { Location: location, 'Cache-Control': 'no-store' };
    if (cookies.length) headers['Set-Cookie'] = cookies;
    res.writeHead(302, headers);
    res.end();
}

function resolveDashboardBaseUrl(env, port) {
    const explicit = (env.DASHBOARD_URL || '').trim().replace(/\/+$/, '');
    if (explicit) return explicit;
    const railwayDomain = (env.RAILWAY_PUBLIC_DOMAIN || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (railwayDomain) return `https://${railwayDomain}`;
    return `http://localhost:${port}`;
}

function createDashboard({ client, settingsStore, scheduler, profileManager, voiceManager = null, getBotConfig = () => null, onBotConfigChanged = null, env = process.env }) {
    const port = Number(env.PORT) || 3000;
    const host = (env.HOST || '0.0.0.0').trim();
    const rawBaseUrl = resolveDashboardBaseUrl(env, port);
    const clientSecret = (env.CLIENT_SECRET || '').trim();
    const clientId = (env.CLIENT_ID || '').trim();
    const isHttps = rawBaseUrl.startsWith('https://');
    const configured = Boolean(clientSecret);

    // Owner IDs: optional OWNER_IDS env var (comma separated) + auto-detected Discord App Owner
    const ownerIds = new Set(
        String(env.OWNER_IDS || env.OWNER_ID || '')
            .split(',')
            .map((x) => x.trim())
            .filter(isSnowflake)
    );

    function addOwnerIds(ids = []) {
        for (const id of ids) {
            if (isSnowflake(String(id || ''))) ownerIds.add(String(id));
        }
    }

    function isBotOwner(userId) {
        return Boolean(userId && ownerIds.has(String(userId)));
    }

    const sessions = new Map();
    const lastActionByGuild = new Map();

    function getAppId() {
        return client.user?.id || clientId;
    }

    function buildInviteUrl(guildId) {
        const id = getAppId();
        if (!id) return '';
        const perms = (
            PermissionFlagsBits.ViewChannel |
            PermissionFlagsBits.SendMessages |
            PermissionFlagsBits.EmbedLinks |
            PermissionFlagsBits.AttachFiles |
            PermissionFlagsBits.MentionEveryone |
            PermissionFlagsBits.ChangeNickname |
            PermissionFlagsBits.Connect |
            PermissionFlagsBits.Speak
        ).toString();
        const extra = guildId ? `&guild_id=${encodeURIComponent(guildId)}` : '';
        return `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(id)}&scope=bot%20applications.commands&permissions=${perms}${extra}`;
    }

    function cookieAttr(maxAgeSec, req) {
        const forwardedProto = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim();
        const secure = isHttps || forwardedProto === 'https';
        return `; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure ? '; Secure' : ''}`;
    }

    function getSession(req) {
        const cookies = parseCookies(req.headers.cookie);
        const sid = cookies[SESSION_COOKIE];
        if (!sid) return null;
        const sess = sessions.get(sid);
        if (!sess) return null;
        if (Date.now() > sess.expiresAt) {
            sessions.delete(sid);
            return null;
        }
        return { sid, ...sess };
    }

    function isSameOrigin(req) {
        const origin = req.headers.origin;
        const referer = req.headers.referer;
        if (!origin && !referer) return true;
        try {
            const expectedOrigin = new URL(rawBaseUrl).origin;
            if (origin) return new URL(origin).origin === expectedOrigin;
            return new URL(referer).origin === expectedOrigin;
        } catch {
            return false;
        }
    }

    function requireCsrf(req, session) {
        if (!isSameOrigin(req)) return false;
        const token = req.headers['x-csrf-token'];
        return safeEqual(String(token || ''), session.csrfToken);
    }

    function canManageGuild(userGuild) {
        if (!userGuild) return false;
        if (userGuild.owner) return true;
        try {
            const p = BigInt(userGuild.permissions || '0');
            return (p & PERM_ADMIN) === PERM_ADMIN || (p & PERM_MANAGE_GUILD) === PERM_MANAGE_GUILD;
        } catch {
            return false;
        }
    }

    function userCanAccessGuild(session, guildId) {
        if (isBotOwner(session.user.id)) return true;
        const match = session.guilds.find((g) => g.id === guildId);
        return canManageGuild(match);
    }

    function buildOwnerServerList() {
        const list = [];
        for (const g of client.guilds.cache.values()) {
            const st = settingsStore.get(g.id);
            const ch = st.channelId ? g.channels?.cache?.get(st.channelId) : null;
            const ownerUser = g.ownerId ? client.users?.cache?.get(g.ownerId) : null;
            list.push({
                id: g.id,
                name: g.name,
                iconUrl: g.iconURL?.({ size: 128 }) || '',
                bannerUrl: g.bannerURL?.({ size: 512 }) || '',
                memberCount: g.memberCount ?? null,
                ownerId: g.ownerId || '',
                ownerName: ownerUser ? (ownerUser.globalName || ownerUser.username) : '',
                joinedAt: g.joinedTimestamp || null,
                channelId: st.channelId || '',
                channelName: ch?.name || '',
                city: st.city,
                country: st.country,
                embedStyle: st.embedStyle || 'luxury',
                botPresent: true,
                configured: Boolean(st.channelId),
            });
        }
        list.sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0));
        return list;
    }

    async function handleOAuthCallback(req, res, url) {
        const cookies = parseCookies(req.headers.cookie);
        const expectedState = cookies[STATE_COOKIE];
        const state = url.searchParams.get('state');
        const code = url.searchParams.get('code');

        const clearState = `${STATE_COOKIE}=${cookieAttr(0, req)}`;
        if (!code || !state || !expectedState || !safeEqual(state, expectedState)) {
            return redirect(res, '/?error=oauth_state', [clearState]);
        }

        const appId = getAppId();
        const body = new URLSearchParams({
            client_id: appId,
            client_secret: clientSecret,
            grant_type: 'authorization_code',
            code,
            redirect_uri: `${rawBaseUrl}/callback`,
        });

        const tokenRes = await fetch('https://discord.com/api/v10/oauth2/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body,
        });
        if (!tokenRes.ok) {
            return redirect(res, '/?error=oauth_token', [clearState]);
        }
        const tokenData = await tokenRes.json();
        const authHeader = { Authorization: `Bearer ${tokenData.access_token}` };

        const [userRes, guildsRes] = await Promise.all([
            fetch('https://discord.com/api/v10/users/@me', { headers: authHeader }),
            fetch('https://discord.com/api/v10/users/@me/guilds', { headers: authHeader }),
        ]);

        if (!userRes.ok || !guildsRes.ok) {
            return redirect(res, '/?error=oauth_profile', [clearState]);
        }

        const user = await userRes.json();
        const guilds = await guildsRes.json();

        const sid = crypto.randomBytes(32).toString('hex');
        const csrfToken = crypto.randomBytes(24).toString('hex');
        sessions.set(sid, {
            user: {
                id: user.id,
                username: user.global_name || user.username,
                avatar: user.avatar,
            },
            guilds: Array.isArray(guilds) ? guilds.filter(canManageGuild) : [],
            csrfToken,
            expiresAt: Date.now() + SESSION_TTL_MS,
        });

        return redirect(res, '/', [
            clearState,
            `${SESSION_COOKIE}=${encodeURIComponent(sid)}${cookieAttr(SESSION_TTL_MS / 1000, req)}`,
        ]);
    }

    const server = http.createServer(async (req, res) => {
        try {
            const url = new URL(req.url || '/', rawBaseUrl);
            const p = url.pathname;

            if (sessions.size > 200) {
                const now = Date.now();
                for (const [k, v] of sessions.entries()) {
                    if (now > v.expiresAt) sessions.delete(k);
                }
            }

            // ── Static Brand & Mosque Banner Assets ──
            if (req.method === 'GET' && STATIC_ASSETS.has(p)) {
                const info = STATIC_ASSETS.get(p);
                const full = path.join(ASSETS_DIR, info.file);
                if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Asset not found' });
                setSecurityHeaders(res);
                res.writeHead(200, {
                    'Content-Type': info.mime,
                    'Cache-Control': 'public, max-age=86400',
                });
                return fs.createReadStream(full).pipe(res);
            }

            // ── Railway Health Check ──
            if (req.method === 'GET' && p === '/health') {
                return sendJson(res, 200, {
                    ok: true,
                    app: APP_NAME,
                    credit: CREDIT_TEXT,
                    botReady: Boolean(client.user),
                    guilds: client.guilds?.cache?.size ?? 0,
                });
            }

            // ── Public Live Prayer Timings Preview (for instant emirate/city switching!) ──
            if (req.method === 'GET' && p === '/api/preview-timings') {
                const city = String(url.searchParams.get('city') || 'Abu Dhabi').trim().slice(0, 80);
                const country = String(url.searchParams.get('country') || 'AE').trim().toUpperCase();
                const method = String(url.searchParams.get('method') || '16').trim();
                const school = String(url.searchParams.get('school') || '0').trim() === '1' ? '1' : '0';
                if (!/^[A-Z]{2}$/.test(country) || !city) {
                    return sendJson(res, 400, { error: 'Invalid city or country' });
                }
                const pd = await getPrayerData({ city, country, method, school });
                return sendJson(res, 200, {
                    timings: pd.timings,
                    sunrise: pd.sunrise,
                    imsak: pd.imsak,
                    hijri: pd.hijri,
                    qibla: pd.qibla,
                    timezone: pd.timezone,
                    dateKey: pd.dateKey,
                    inRamadan: isRamadan(pd.hijri),
                    daysToRamadan: daysUntilHijriDate(pd.hijri, 9, 1),
                    occasions: getUpcomingOccasions(pd.hijri),
                });
            }

            // ── Legal Pages (Required for Discord App Verification) ──
            if (req.method === 'GET' && p === '/terms') {
                return sendHtml(res, 200, renderLegalPage('terms', { baseUrl: rawBaseUrl }));
            }
            if (req.method === 'GET' && p === '/privacy') {
                return sendHtml(res, 200, renderLegalPage('privacy', { baseUrl: rawBaseUrl }));
            }

            // ── Pages ──
            if (req.method === 'GET' && (p === '/' || /^\/server\/\d{17,20}$/.test(p))) {
                const bc = getBotConfig();
                return sendHtml(res, 200, renderHtmlPage({
                    configured,
                    baseUrl: rawBaseUrl,
                    inviteUrl: buildInviteUrl(),
                    botName: client.user?.username || APP_NAME,
                    guildCount: client.guilds?.cache?.size ?? 0,
                    botProfile: bc ? bc.get() : null,
                }));
            }

            // ── OAuth2 ──
            if (req.method === 'GET' && p === '/login') {
                if (!configured || !getAppId()) return redirect(res, '/');
                const state = crypto.randomBytes(16).toString('hex');
                const authUrl =
                    `https://discord.com/oauth2/authorize` +
                    `?client_id=${encodeURIComponent(getAppId())}` +
                    `&response_type=code` +
                    `&redirect_uri=${encodeURIComponent(`${rawBaseUrl}/callback`)}` +
                    `&scope=${encodeURIComponent('identify guilds')}` +
                    `&state=${encodeURIComponent(state)}`;
                return redirect(res, authUrl, [`${STATE_COOKIE}=${state}${cookieAttr(600, req)}`]);
            }

            if (req.method === 'GET' && p === '/callback') {
                if (!configured) return redirect(res, '/');
                return await handleOAuthCallback(req, res, url);
            }

            if (req.method === 'POST' && p === '/logout') {
                const session = getSession(req);
                if (session) {
                    if (!requireCsrf(req, session)) return sendJson(res, 403, { error: 'Invalid CSRF token' });
                    sessions.delete(session.sid);
                }
                return sendJson(res, 200, { ok: true }, {
                    'Set-Cookie': `${SESSION_COOKIE}=${cookieAttr(0, req)}`,
                });
            }

            // ── API: /api/me ──
            if (req.method === 'GET' && p === '/api/me') {
                const session = getSession(req);
                if (!session) return sendJson(res, 401, { error: 'يرجى تسجيل الدخول' });

                const ownerFlag = isBotOwner(session.user.id);
                const avatarUrl = session.user.avatar
                    ? `https://cdn.discordapp.com/avatars/${session.user.id}/${session.user.avatar}.png?size=64`
                    : '';

                const guilds = session.guilds.map((g) => ({
                    id: g.id,
                    name: g.name,
                    iconUrl: g.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=128` : '',
                    botPresent: client.guilds.cache.has(g.id),
                    inviteUrl: buildInviteUrl(g.id),
                }));
                guilds.sort((a, b) => Number(b.botPresent) - Number(a.botPresent));

                return sendJson(res, 200, {
                    user: {
                        id: session.user.id,
                        username: session.user.username,
                        avatarUrl,
                        isBotOwner: ownerFlag,
                        guilds,
                        // STRICT: only the Bot Owner receives all bot servers, logs & global config!
                        ownerServers: ownerFlag ? buildOwnerServerList() : null,
                        recentLogs: ownerFlag && scheduler?.getRecentLogs ? scheduler.getRecentLogs() : null,
                        botConfig: ownerFlag && getBotConfig() ? getBotConfig().get() : null,
                    },
                    csrfToken: session.csrfToken,
                });
            }

            // ── API: Bot Owner ONLY list of all servers ──
            if (req.method === 'GET' && p === '/api/owner/servers') {
                const session = getSession(req);
                if (!session) return sendJson(res, 401, { error: 'يرجى تسجيل الدخول' });
                if (!isBotOwner(session.user.id)) {
                    return sendJson(res, 403, { error: 'هذه القائمة خاصة بمالك البوت فقط' });
                }
                return sendJson(res, 200, { servers: buildOwnerServerList() });
            }

            // ── API: Bot Owner ONLY global Bot Config (About Me & Custom Status) ──
            if (p === '/api/owner/bot-config') {
                const session = getSession(req);
                if (!session) return sendJson(res, 401, { error: 'يرجى تسجيل الدخول' });
                if (!isBotOwner(session.user.id)) {
                    return sendJson(res, 403, { error: 'هذا الإعداد خاص بمالك البوت فقط' });
                }
                const bc = getBotConfig();
                if (!bc) return sendJson(res, 503, { error: 'Bot config unavailable' });
                if (req.method === 'GET') {
                    return sendJson(res, 200, { botConfig: bc.get() });
                }
                if (req.method === 'POST') {
                    if (!requireCsrf(req, session)) return sendJson(res, 403, { error: 'Invalid CSRF token' });
                    const body = await readJsonBody(req);
                    const result = bc.update(body);
                    if (!result.ok) return sendJson(res, 400, { error: result.errors.join(' | ') });
                    if (onBotConfigChanged) await onBotConfigChanged(result.config);
                    return sendJson(res, 200, { ok: true, botConfig: result.config });
                }
            }

            // ── API: Guild endpoints ──
            const guildMatch = p.match(/^\/api\/guilds\/(\d{17,20})(?:\/(settings|test|profile-sync|action|leave))?$/);
            if (guildMatch) {
                const session = getSession(req);
                if (!session) return sendJson(res, 401, { error: 'يرجى تسجيل الدخول' });

                const guildId = guildMatch[1];
                const action = guildMatch[2] || '';

                if (!isSnowflake(guildId) || !userCanAccessGuild(session, guildId)) {
                    return sendJson(res, 403, { error: 'ليس لديك صلاحية إدارة هذا السيرفر' });
                }

                const guild = client.guilds.cache.get(guildId);
                if (!guild) {
                    return sendJson(res, 404, { error: 'البوت غير مضاف لهذا السيرفر' });
                }

                // GET /api/guilds/:id
                if (req.method === 'GET' && !action) {
                    const settings = settingsStore.get(guildId);
                    const channels = [...guild.channels.cache.values()]
                        .filter((c) => SENDABLE_CHANNEL_TYPES.has(c.type))
                        .sort((a, b) => (a.rawPosition ?? 0) - (b.rawPosition ?? 0))
                        .map((c) => ({ id: c.id, name: c.name }));

                    const voiceChannels = [...guild.channels.cache.values()]
                        .filter((c) => VOICE_CHANNEL_TYPES.has(c.type))
                        .sort((a, b) => (a.rawPosition ?? 0) - (b.rawPosition ?? 0))
                        .map((c) => ({ id: c.id, name: c.name }));

                    const roles = [...guild.roles.cache.values()]
                        .filter((r) => r.id !== guild.id && !r.managed)
                        .sort((a, b) => (b.position ?? 0) - (a.position ?? 0))
                        .map((r) => ({ id: r.id, name: r.name }));

                    let timings = null;
                    let sunrise = null;
                    let imsak = null;
                    let hijri = null;
                    let qibla = null;
                    let timezone = null;
                    let dateKey = null;
                    try {
                        const pd = await getPrayerData(settings);
                        timings = pd.timings;
                        sunrise = pd.sunrise;
                        imsak = pd.imsak;
                        hijri = pd.hijri;
                        qibla = pd.qibla;
                        timezone = pd.timezone;
                        dateKey = pd.dateKey;
                    } catch {
                        // Keep page usable if Aladhan is temporarily unreachable
                    }

                    const ownerUser = guild.ownerId ? client.users?.cache?.get(guild.ownerId) : null;
                    return sendJson(res, 200, {
                        guild: {
                            id: guild.id,
                            name: guild.name,
                            iconUrl: guild.iconURL?.({ size: 128 }) || '',
                            bannerUrl: guild.bannerURL?.({ size: 1024 }) || '',
                            memberCount: guild.memberCount ?? null,
                            ownerId: guild.ownerId || '',
                            ownerName: ownerUser ? (ownerUser.globalName || ownerUser.username) : '',
                        },
                        isBotOwner: isBotOwner(session.user.id),
                        voiceAvailable: voiceManager ? voiceManager.isAvailable() : false,
                        hasAudioFile: voiceManager ? voiceManager.hasAudioFile() : false,
                        channels,
                        voiceChannels,
                        roles,
                        settings,
                        timings,
                        sunrise,
                        imsak,
                        hijri,
                        inRamadan: isRamadan(hijri),
                        daysToRamadan: daysUntilHijriDate(hijri, 9, 1),
                        occasions: getUpcomingOccasions(hijri),
                        qibla,
                        timezone,
                        dateKey,
                    });
                }

                if (req.method === 'POST' && !requireCsrf(req, session)) {
                    return sendJson(res, 403, { error: 'Invalid CSRF token' });
                }

                // POST /api/guilds/:id/leave — STRICTLY BOT OWNER ONLY
                if (req.method === 'POST' && action === 'leave') {
                    if (!isBotOwner(session.user.id)) {
                        return sendJson(res, 403, { error: 'إخراج البوت من السيرفر متاح لمالك البوت فقط' });
                    }
                    const name = guild.name;
                    await guild.leave();
                    console.log(`👋 مالك البوت أخرج البوت من: ${name} (${guildId})`);
                    return sendJson(res, 200, { ok: true, left: name });
                }

                // POST /api/guilds/:id/settings
                if (req.method === 'POST' && action === 'settings') {
                    const body = await readJsonBody(req);
                    const prev = settingsStore.get(guildId);
                    const { settings: next, errors } = sanitizeSettings(body, prev, guild);
                    if (errors.length) {
                        return sendJson(res, 400, { error: errors.join(' | ') });
                    }

                    let timings = null;
                    let sunrise = null;
                    let hijri = null;
                    let qibla = null;
                    let timezone = null;
                    let dateKey = null;
                    const locationChanged =
                        next.city !== prev.city ||
                        next.country !== prev.country ||
                        next.method !== prev.method ||
                        next.school !== prev.school;

                    try {
                        const pd = await getPrayerData(next, { force: locationChanged });
                        timings = pd.timings;
                        sunrise = pd.sunrise;
                        hijri = pd.hijri;
                        qibla = pd.qibla;
                        timezone = pd.timezone;
                        dateKey = pd.dateKey;
                    } catch (err) {
                        if (locationChanged) {
                            return sendJson(res, 400, { error: `تعذر التحقق من الموقع (${next.city}, ${next.country}): ${err.message}` });
                        }
                    }

                    const saved = settingsStore.set(guildId, next);
                    scheduler.resetGuildState(guildId);
                    await scheduler.tickGuild(guild);

                    const profileChanged =
                        saved.avatarMode !== prev.avatarMode ||
                        saved.customAvatarUrl !== prev.customAvatarUrl ||
                        saved.bannerMode !== prev.bannerMode ||
                        saved.customBannerUrl !== prev.customBannerUrl ||
                        saved.botNickname !== prev.botNickname ||
                        saved.botBio !== prev.botBio;
                    if (profileChanged) {
                        await profileManager.applyServerProfile(guild, { force: true });
                    }

                    return sendJson(res, 200, { settings: saved, timings, sunrise, hijri, qibla, timezone, dateKey });
                }

                // POST /api/guilds/:id/test OR /api/guilds/:id/action
                if (req.method === 'POST' && (action === 'test' || action === 'action')) {
                    const last = lastActionByGuild.get(guildId) || 0;
                    if (Date.now() - last < TEST_COOLDOWN_MS) {
                        return sendJson(res, 429, { error: 'يرجى الانتظار 8 ثوانٍ قبل الإرسال مجدداً' });
                    }
                    const settings = settingsStore.get(guildId);
                    if (!settings.channelId) {
                        return sendJson(res, 400, { error: 'اختر قناة التنبيهات واحفظ الإعدادات أولاً' });
                    }
                    const body = action === 'action' ? await readJsonBody(req) : { type: 'adhan' };
                    const type = String(body.type || 'adhan');
                    const pd = await getPrayerData(settings);

                    if (type === 'schedule') {
                        await sendDailySchedule({
                            client, channel: settings.channelId,
                            timings: pd.timings, sunrise: pd.sunrise, hijri: pd.hijri,
                            timezone: pd.timezone, qibla: pd.qibla, settings, dashboardUrl: rawBaseUrl,
                        });
                    } else if (type === 'adhkar') {
                        const pk = getCurrentPrayer(pd.timings, pd.timezone);
                        await sendPostPrayerAdhkar({ client, channel: settings.channelId, prayerKey: pk, settings });
                    } else if (type === 'kahf') {
                        await sendFridayKahf({ client, channel: settings.channelId, settings });
                    } else {
                        const pk = getCurrentPrayer(pd.timings, pd.timezone);
                        await sendPrayerNotification({
                            client, channel: settings.channelId, prayerKey: pk,
                            timings: pd.timings, sunrise: pd.sunrise, hijri: pd.hijri,
                            timezone: pd.timezone, settings, dashboardUrl: rawBaseUrl,
                        });
                    }
                    lastActionByGuild.set(guildId, Date.now());
                    return sendJson(res, 200, { ok: true });
                }

                // POST /api/guilds/:id/profile-sync
                if (req.method === 'POST' && action === 'profile-sync') {
                    const result = await profileManager.applyServerProfile(guild, { force: true });
                    if (result.error) return sendJson(res, 502, { error: result.error });
                    return sendJson(res, 200, {
                        ok: true,
                        message: '🖼️ تم تحديث أيقونة وبانر واسم البوت في هذا السيرفر',
                        result,
                    });
                }
            }

            return sendJson(res, 404, { error: 'Not found' });
        } catch (err) {
            const status = err.status || 500;
            if (status >= 500) console.error('❌ خطأ في لوحة التحكم:', err.message);
            return sendJson(res, status, { error: err.message || 'Internal Server Error' });
        }
    });

    return {
        start() {
            return new Promise((resolve) => {
                server.listen(port, host, () => {
                    console.log(`🌐 لوحة التحكم ${APP_NAME} (${CREDIT_TEXT}): ${rawBaseUrl} [listening on ${host}:${port}]${configured ? '' : ' (بحاجة لإضافة CLIENT_SECRET في المتغيرات)'}`);
                    resolve(server);
                });
            });
        },
        stop() {
            return new Promise((resolve) => server.close(() => resolve()));
        },
        addOwnerIds,
        isBotOwner,
        url: rawBaseUrl,
        configured,
        server,
    };
}

module.exports = { createDashboard, resolveDashboardBaseUrl };
