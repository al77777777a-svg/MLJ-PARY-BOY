// ─── Public Web Dashboard (Railway-ready, zero extra deps) ─
// Discord OAuth2 sign-in, full per-server bot customization, Made by Misty.
const http = require('http');
const crypto = require('crypto');
const { PermissionFlagsBits } = require('discord.js');
const {
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
    METHODS,
    SENDABLE_CHANNEL_TYPES,
    isSnowflake,
    sanitizeSettings,
} = require('./options');
const { getPrayerData, getCurrentPrayer } = require('./prayer');
const { sendPrayerNotification } = require('./messages');

const SESSION_COOKIE = 'pb_session';
const STATE_COOKIE = 'pb_oauth_state';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 24 * 1024;
const TEST_COOLDOWN_MS = 10 * 1000;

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

function renderHtmlPage({ configured, baseUrl, inviteUrl, botName }) {
    const bootConfig = JSON.stringify({
        configured,
        baseUrl,
        inviteUrl,
        botName: botName || 'Prayer Bot',
        credit: CREDIT_TEXT,
        methods: METHODS,
        prayers: PRAYER_ORDER.map((k) => ({ key: k, ...PRAYERS[k] })),
    }).replace(/</g, '\\u003c');

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>لوحة تحكم بوت الصلاة — ${CREDIT_TEXT}</title>
<meta name="description" content="لوحة تحكم بوت مواقيت الصلاة والأذكار في Discord — تحكم كامل لكل سيرفر. ${CREDIT_TEXT}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #07110e;
    --bg-2: #0d1e18;
    --card: rgba(15, 34, 28, 0.9);
    --card-border: rgba(212, 175, 55, 0.24);
    --gold: #d4af37;
    --gold-soft: #f2da7d;
    --emerald: #1f8a5b;
    --emerald-bright: #2bc47b;
    --text: #eef6f2;
    --muted: #9eb5aa;
    --danger: #e05d5d;
    --input-bg: #091713;
    --discord-bg: #2b2d31;
    --discord-card: #1e1f22;
    --radius: 16px;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: 'Cairo', system-ui, -apple-system, sans-serif;
    background:
      radial-gradient(1000px 440px at 88% -12%, rgba(31,138,91,.3), transparent 60%),
      radial-gradient(760px 380px at 8% 12%, rgba(212,175,55,.15), transparent 55%),
      linear-gradient(180deg, var(--bg), var(--bg-2));
    color: var(--text);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  .wrap { max-width: 1120px; width: 100%; margin: 0 auto; padding: 24px 18px 40px; flex: 1; }
  header.topbar {
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
    padding: 14px 18px; border-radius: var(--radius);
    background: var(--card); border: 1px solid var(--card-border);
    backdrop-filter: blur(12px); margin-bottom: 24px; flex-wrap: wrap;
  }
  .brand { display: flex; align-items: center; gap: 12px; cursor: pointer; text-decoration: none; color: inherit; }
  .brand-badge {
    width: 46px; height: 46px; border-radius: 13px;
    display: grid; place-items: center; font-size: 23px;
    background: linear-gradient(135deg, var(--emerald), #0f4c34);
    border: 1px solid rgba(212,175,55,.45);
    box-shadow: 0 6px 18px rgba(0,0,0,.3);
  }
  .brand h1 { margin: 0; font-size: 18px; font-weight: 800; line-height: 1.2; }
  .brand small { color: var(--gold-soft); font-size: 12px; font-weight: 700; }
  .user-box { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .avatar { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; border: 1px solid var(--card-border); background: #143027; }
  .btn {
    border: 1px solid transparent; border-radius: 12px; padding: 10px 18px;
    font-family: inherit; font-weight: 700; font-size: 14px; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none;
    transition: transform .12s ease, opacity .15s ease, background .15s ease;
  }
  .btn:hover { transform: translateY(-1px); }
  .btn:disabled { opacity: .55; cursor: not-allowed; transform: none; }
  .btn-primary { background: linear-gradient(135deg, var(--emerald-bright), var(--emerald)); color: #052015; }
  .btn-gold { background: linear-gradient(135deg, var(--gold-soft), var(--gold)); color: #201902; }
  .btn-ghost { background: rgba(255,255,255,.06); color: var(--text); border-color: rgba(255,255,255,.14); }
  .hero {
    background: var(--card); border: 1px solid var(--card-border);
    border-radius: 24px; padding: 48px 28px; text-align: center;
    box-shadow: 0 20px 60px rgba(0,0,0,.35);
  }
  .hero-badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 14px; border-radius: 999px; font-size: 12px; font-weight: 800;
    background: rgba(212,175,55,.14); color: var(--gold-soft);
    border: 1px solid rgba(212,175,55,.35); margin-bottom: 16px;
  }
  .hero h2 { font-size: 30px; margin: 0 0 12px; color: var(--gold-soft); line-height: 1.3; }
  .hero p { color: var(--muted); max-width: 650px; margin: 0 auto 26px; line-height: 1.85; font-size: 15px; }
  .hero-actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }
  .feature-row {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 14px; margin-top: 28px; text-align: right;
  }
  .feat {
    background: rgba(9, 23, 19, .75); border: 1px solid rgba(255,255,255,.08);
    border-radius: 14px; padding: 14px 16px;
  }
  .feat strong { display: block; margin-bottom: 4px; color: var(--text); font-size: 14px; }
  .feat small { color: var(--muted); font-size: 12px; line-height: 1.6; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)); gap: 16px; }
  .card {
    background: var(--card); border: 1px solid var(--card-border);
    border-radius: var(--radius); padding: 20px;
  }
  .guild-card { display: flex; flex-direction: column; gap: 14px; }
  .guild-head { display: flex; align-items: center; gap: 12px; }
  .guild-icon {
    width: 52px; height: 52px; border-radius: 14px; object-fit: cover;
    background: #143027; border: 1px solid var(--card-border);
    display: grid; place-items: center; font-weight: 800; color: var(--gold-soft); flex-shrink: 0;
  }
  .guild-name { font-weight: 800; font-size: 16px; }
  .pill {
    display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 700;
    padding: 3px 10px; border-radius: 999px;
  }
  .pill-ok { background: rgba(43,196,123,.16); color: #8ff0be; }
  .pill-off { background: rgba(212,175,55,.15); color: var(--gold-soft); }
  .editor-header {
    display: flex; align-items: center; justify-content: space-between;
    gap: 14px; flex-wrap: wrap; margin-bottom: 18px;
  }
  .banner-preview {
    width: 100%; height: 120px; border-radius: 14px; object-fit: cover;
    border: 1px solid var(--card-border); margin-bottom: 16px; display: block;
    background: linear-gradient(120deg, #0d2b21, #193f32);
  }
  .section-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
  .card h3 { margin: 0 0 14px; font-size: 16px; color: var(--gold-soft); display: flex; align-items: center; gap: 8px; }
  .card.full { grid-column: 1 / -1; }
  label.field { display: block; margin-bottom: 14px; }
  label.field span { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; font-weight: 600; }
  input[type="text"], input[type="number"], input[type="url"], select, textarea {
    width: 100%; padding: 10px 12px; border-radius: 10px;
    border: 1px solid rgba(255,255,255,.14); background: var(--input-bg);
    color: var(--text); font-family: inherit; font-size: 14px;
  }
  textarea { resize: vertical; min-height: 68px; }
  input:focus, select:focus, textarea:focus { outline: none; border-color: var(--gold); }
  .color-row { display: flex; gap: 10px; align-items: center; }
  input[type="color"] {
    width: 52px; height: 42px; padding: 2px; border-radius: 10px;
    border: 1px solid rgba(255,255,255,.18); background: var(--input-bg); cursor: pointer; flex-shrink: 0;
  }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .toggle-row {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,.06);
  }
  .toggle-row:last-child { border-bottom: 0; }
  .toggle-row .meta { display: flex; flex-direction: column; }
  .toggle-row .meta small { color: var(--muted); font-size: 12px; }
  .switch { position: relative; width: 46px; height: 26px; flex-shrink: 0; }
  .switch input { opacity: 0; width: 0; height: 0; }
  .slider {
    position: absolute; inset: 0; border-radius: 999px; cursor: pointer;
    background: rgba(255,255,255,.16); transition: .2s;
  }
  .slider::before {
    content: ""; position: absolute; width: 20px; height: 20px; border-radius: 50%;
    top: 3px; right: 3px; background: #fff; transition: .2s;
  }
  .switch input:checked + .slider { background: var(--emerald-bright); }
  .switch input:checked + .slider::before { transform: translateX(-20px); }
  .prayer-chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip {
    display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px;
    border-radius: 12px; border: 1px solid rgba(255,255,255,.14);
    background: var(--input-bg); cursor: pointer; user-select: none; font-size: 13px; font-weight: 700; color: var(--text);
  }
  .chip.active { border-color: var(--emerald-bright); background: rgba(43,196,123,.18); color: #a7f5cc; }
  .timings-bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-top: 10px; }
  .tbox {
    background: var(--input-bg); border: 1px solid rgba(212,175,55,.18);
    border-radius: 12px; padding: 10px 6px; text-align: center;
  }
  .tbox .name { font-size: 12px; color: var(--muted); }
  .tbox .val { font-size: 15px; font-weight: 800; color: var(--gold-soft); }
  .discord-preview {
    background: var(--discord-bg); border-radius: 14px; padding: 16px;
    border: 1px solid rgba(255,255,255,.08);
  }
  .dp-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .dp-avatar {
    width: 40px; height: 40px; border-radius: 50%; object-fit: cover;
    background: #143027; border: 1px solid rgba(255,255,255,.15);
    display: grid; place-items: center; font-size: 18px; flex-shrink: 0;
  }
  .dp-name { font-weight: 800; font-size: 15px; color: #fff; }
  .dp-app { background: #5865f2; color: #fff; font-size: 10px; font-weight: 800; padding: 1px 5px; border-radius: 4px; margin-right: 6px; }
  .dp-mention { color: #c9cdfb; background: rgba(88,101,242,.28); padding: 1px 5px; border-radius: 4px; font-size: 13px; display: inline-block; margin-bottom: 8px; }
  .dp-embed {
    background: var(--discord-card); border-right: 4px solid #5d4037;
    border-radius: 8px; padding: 14px 16px; max-width: 520px;
  }
  .dp-embed-top { display: flex; justify-content: space-between; gap: 14px; align-items: flex-start; }
  .dp-title { font-weight: 800; font-size: 15px; color: #f2f3f5; margin-bottom: 6px; }
  .dp-desc { font-size: 13px; color: #dbdee1; margin-bottom: 10px; white-space: pre-wrap; line-height: 1.6; }
  .dp-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 6px; }
  .dp-field-name { font-size: 12px; font-weight: 800; color: #f2f3f5; }
  .dp-field-val { font-size: 13px; color: #dbdee1; }
  .dp-thumb { width: 72px; height: 72px; border-radius: 8px; object-fit: cover; flex-shrink: 0; display: none; }
  .dp-img { max-width: 100%; max-height: 190px; border-radius: 8px; margin-top: 10px; display: none; }
  .dp-footer { font-size: 11px; color: #949ba4; margin-top: 10px; }
  .sticky-actions {
    position: sticky; bottom: 14px; margin-top: 20px;
    background: rgba(9, 23, 19, 0.95); border: 1px solid var(--card-border);
    border-radius: 16px; padding: 14px 18px; backdrop-filter: blur(12px);
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    box-shadow: 0 10px 30px rgba(0,0,0,.45);
  }
  .toast {
    position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
    padding: 12px 22px; border-radius: 12px; font-weight: 700; z-index: 999;
    box-shadow: 0 12px 30px rgba(0,0,0,.45); display: none;
  }
  .toast.ok { background: #1c6b47; color: #eafff5; border: 1px solid var(--emerald-bright); }
  .toast.err { background: #6b1c1c; color: #ffecec; border: 1px solid var(--danger); }
  code.inline { background: rgba(0,0,0,.35); padding: 2px 7px; border-radius: 6px; color: var(--gold-soft); font-size: 12px; }
  .hint { color: var(--muted); font-size: 12px; margin-top: -6px; margin-bottom: 12px; line-height: 1.6; }
  .setup-steps { text-align: right; max-width: 660px; margin: 18px auto 0; background: var(--input-bg); padding: 18px 22px; border-radius: 14px; border: 1px solid rgba(255,255,255,.08); line-height: 1.95; }
  footer.credit-bar {
    margin-top: 24px; padding: 16px 18px; text-align: center;
    border-top: 1px solid rgba(212,175,55,.16);
    color: var(--muted); font-size: 13px;
    background: rgba(7, 17, 14, 0.72);
  }
  footer.credit-bar strong {
    color: var(--gold-soft); letter-spacing: 0.4px; font-weight: 800;
  }
  @media (max-width: 640px) {
    .row2 { grid-template-columns: 1fr; }
    .timings-bar { grid-template-columns: repeat(2, 1fr); }
    .hero h2 { font-size: 22px; }
    .section-grid { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<div id="toast" class="toast"></div>
<div class="wrap">
  <header class="topbar">
    <a class="brand" href="/">
      <div class="brand-badge">🕌</div>
      <div>
        <h1>لوحة تحكم بوت الصلاة</h1>
        <small>${CREDIT_TEXT}</small>
      </div>
    </a>
    <div id="userArea" class="user-box"></div>
  </header>
  <main id="app"></main>
</div>
<footer class="credit-bar">
  <span>🕌 Prayer &amp; Adhkar Bot Dashboard — </span><strong>${CREDIT_TEXT}</strong>
</footer>
<script>
const CFG = ${bootConfig};
let ME = null;
let CSRF = '';

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function toast(msg, isErr = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + (isErr ? 'err' : 'ok');
  t.style.display = 'block';
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.style.display = 'none'; }, 3800);
}

async function api(url, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (opts.method && opts.method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    headers['X-CSRF-Token'] = CSRF;
  }
  const res = await fetch(url, { credentials: 'same-origin', ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  return data;
}

function applyTpl(tpl, vars) {
  return String(tpl || '')
    .replace(/\\{prayer\\}/g, vars.prayer)
    .replace(/\\{emoji\\}/g, vars.emoji)
    .replace(/\\{time\\}/g, vars.time)
    .replace(/\\{next\\}/g, vars.next)
    .replace(/\\{nextTime\\}/g, vars.nextTime)
    .replace(/\\{city\\}/g, vars.city)
    .replace(/\\{country\\}/g, vars.country);
}

function footerWithCredit(custom, city, country) {
  const base = String(custom || '').trim() || (city + ', ' + country);
  return base.toLowerCase().includes('misty') ? base : (base + ' • ' + CFG.credit);
}

function renderNotConfigured() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(el('div', { class: 'hero' }, [
    el('div', { class: 'hero-badge', text: '✨ ' + CFG.credit }),
    el('h2', { text: '⚙️ لوحة التحكم تحتاج إعداد OAuth2' }),
    el('p', { text: 'أضف CLIENT_SECRET (و DASHBOARD_URL إن لم تكن على Railway) في متغيرات البيئة لتفعيل تسجيل الدخول للجميع عبر المتصفح.' }),
    el('div', { class: 'setup-steps' }, [
      el('div', { text: '1. افتح Discord Developer Portal واختر تطبيق البوت.' }),
      el('div', { text: '2. من قسم OAuth2 انسخ Client Secret.' }),
      el('div', {}, ['3. أضف Redirect URL: ', el('code', { class: 'inline', text: CFG.baseUrl + '/callback' })]),
      el('div', {}, ['4. ضع ', el('code', { class: 'inline', text: 'CLIENT_SECRET' }), ' في Railway Variables ثم أعد التشغيل.']),
    ]),
  ]));
}

function renderLanding() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  const actions = [el('a', { class: 'btn btn-gold', href: '/login', text: '🔐 تسجيل الدخول عبر Discord' })];
  if (CFG.inviteUrl) {
    actions.push(el('a', { class: 'btn btn-ghost', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ إضافة البوت لسيرفرك' }));
  }
  app.appendChild(el('div', { class: 'hero' }, [
    el('div', { class: 'hero-badge', text: '✨ ' + CFG.credit }),
    el('h2', { text: 'تحكم كامل ببوت الصلاة لكل سيرفر من المتصفح' }),
    el('p', { text: 'سجّل دخولك بديسكورد وعدّل كل شيء في سيرفرك بشكل مستقل: القناة، المدينة، الأوقات، الأذان، الأذكار، اسم البوت، أيقونته وبانره، وشكل ولون ورسالة الإيمبد مع معاينة مباشرة.' }),
    el('div', { class: 'hero-actions' }, actions),
    el('div', { class: 'feature-row' }, [
      el('div', { class: 'feat' }, [
        el('strong', { text: '🖼️ مظهر مستقل لكل سيرفر' }),
        el('small', { text: 'انسخ أيقونة وبانر السيرفر أو ضع صوراً ولقباً خاصاً للبوت داخل سيرفرك.' }),
      ]),
      el('div', { class: 'feat' }, [
        el('strong', { text: '🎨 تعديل كامل للإيمبد' }),
        el('small', { text: 'غيّر اللون، العنوان، الرسالة الإضافية، التذييل، والصورة مع معاينة مباشرة.' }),
      ]),
      el('div', { class: 'feat' }, [
        el('strong', { text: '🌍 توقيت دقيق لكل مدينة' }),
        el('small', { text: 'اختر المدينة والدولة وطريقة الحساب ويعمل البوت تلقائياً بتوقيتها.' }),
      ]),
      el('div', { class: 'feat' }, [
        el('strong', { text: '🔒 آمن للإدارة فقط' }),
        el('small', { text: 'لا يظهر لك إلا السيرفرات التي تملك فيها صلاحية Administrator أو Manage Server.' }),
      ]),
    ]),
  ]));
}

function renderUserArea() {
  const box = document.getElementById('userArea');
  box.innerHTML = '';
  if (!ME) return;
  if (ME.avatarUrl) box.appendChild(el('img', { class: 'avatar', src: ME.avatarUrl, alt: '' }));
  box.appendChild(el('span', { text: ME.username, style: 'font-weight:700;font-size:14px;' }));
  box.appendChild(el('button', {
    class: 'btn btn-ghost',
    text: 'خروج',
    onclick: async () => {
      await api('/logout', { method: 'POST' }).catch(() => {});
      location.href = '/';
    },
  }));
}

function renderGuildList() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(el('div', { class: 'editor-header' }, [
    el('div', {}, [
      el('h2', { style: 'margin:0;color:var(--gold-soft);', text: 'اختر السيرفر الذي تريد إدارته' }),
      el('small', { style: 'color:var(--muted);', text: 'تظهر فقط السيرفرات التي تملك فيها صلاحية Administrator أو Manage Server' }),
    ]),
    CFG.inviteUrl ? el('a', { class: 'btn btn-primary', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ دعوة البوت لسيرفر جديد' }) : null,
  ]));

  if (!ME.guilds.length) {
    app.appendChild(el('div', { class: 'card' }, [
      el('p', { style: 'margin:0;color:var(--muted);text-align:center;', text: 'لا توجد سيرفرات تملك فيها صلاحية الإدارة.' }),
    ]));
    return;
  }

  const grid = el('div', { class: 'grid' });
  for (const g of ME.guilds) {
    const iconNode = g.iconUrl
      ? el('img', { class: 'guild-icon', src: g.iconUrl, alt: '' })
      : el('div', { class: 'guild-icon', text: (g.name || '?').slice(0, 2) });
    const action = g.botPresent
      ? el('a', { class: 'btn btn-primary', href: '/server/' + g.id, text: '⚙️ تحكم كامل بالسيرفر' })
      : el('a', { class: 'btn btn-ghost', href: g.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ أضف البوت أولاً' });
    grid.appendChild(el('div', { class: 'card guild-card' }, [
      el('div', { class: 'guild-head' }, [
        iconNode,
        el('div', {}, [
          el('div', { class: 'guild-name', text: g.name }),
          el('span', { class: 'pill ' + (g.botPresent ? 'pill-ok' : 'pill-off'), text: g.botPresent ? '● البوت موجود' : '○ غير مضاف' }),
        ]),
      ]),
      action,
    ]));
  }
  app.appendChild(grid);
}

function makeToggle(label, hint, checked, onChange) {
  const input = el('input', { type: 'checkbox' });
  input.checked = Boolean(checked);
  input.addEventListener('change', () => onChange(input.checked));
  return el('div', { class: 'toggle-row' }, [
    el('div', { class: 'meta' }, [
      el('strong', { text: label }),
      hint ? el('small', { text: hint }) : null,
    ]),
    el('label', { class: 'switch' }, [input, el('span', { class: 'slider' })]),
  ]);
}

async function renderGuildEditor(guildId) {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(el('div', { class: 'card', text: '⏳ جاري تحميل إعدادات السيرفر...' }));

  let data;
  try {
    data = await api('/api/guilds/' + encodeURIComponent(guildId));
  } catch (err) {
    app.innerHTML = '';
    app.appendChild(el('div', { class: 'card' }, [
      el('p', { style: 'color:#ffb4b4;', text: '❌ ' + err.message }),
      el('a', { class: 'btn btn-ghost', href: '/', text: '← العودة للسيرفرات' }),
    ]));
    return;
  }

  const s = { ...data.settings, prayers: [...data.settings.prayers] };
  let liveTimings = data.timings || null;
  app.innerHTML = '';

  app.appendChild(el('div', { class: 'editor-header' }, [
    el('div', { style: 'display:flex;align-items:center;gap:12px;' }, [
      data.guild.iconUrl
        ? el('img', { class: 'guild-icon', src: data.guild.iconUrl, alt: '' })
        : el('div', { class: 'guild-icon', text: (data.guild.name || '?').slice(0, 2) }),
      el('div', {}, [
        el('h2', { style: 'margin:0;color:var(--gold-soft);', text: data.guild.name }),
        el('small', { style: 'color:var(--muted);', text: data.timezone ? ('المنطقة الزمنية: ' + data.timezone) : 'إعدادات مستقلة لهذا السيرفر' }),
      ]),
    ]),
    el('a', { class: 'btn btn-ghost', href: '/', text: '← كل السيرفرات' }),
  ]));

  if (data.guild.bannerUrl) {
    app.appendChild(el('img', { class: 'banner-preview', src: data.guild.bannerUrl, alt: '' }));
  }

  // ── Live Discord Embed Preview refs ──
  const dpAvatarImg = el('img', { class: 'dp-avatar', alt: '', style: 'display:none;' });
  const dpAvatarEmoji = el('div', { class: 'dp-avatar', text: '🕌' });
  const dpBotName = el('span', { class: 'dp-name' });
  const dpMention = el('div', { class: 'dp-mention' });
  const dpEmbed = el('div', { class: 'dp-embed' });
  const dpTitle = el('div', { class: 'dp-title' });
  const dpDesc = el('div', { class: 'dp-desc' });
  const dpNextName = el('div', { class: 'dp-field-name', text: 'الصلاة القادمة (الظهر)' });
  const dpNextVal = el('div', { class: 'dp-field-val', text: '12:20' });
  const dpCurName = el('div', { class: 'dp-field-name', text: 'الصلاة الحالية (الفجر)' });
  const dpCurVal = el('div', { class: 'dp-field-val', text: '05:30' });
  const dpThumb = el('img', { class: 'dp-thumb', alt: '' });
  const dpImg = el('img', { class: 'dp-img', alt: '' });
  const dpFooter = el('div', { class: 'dp-footer' });

  function updatePreview() {
    const vars = {
      prayer: 'الفجر',
      emoji: '🌅',
      time: liveTimings?.Fajr || '05:30',
      next: 'الظهر',
      nextTime: liveTimings?.Dhuhr || '12:20',
      city: s.city || 'Abu Dhabi',
      country: s.country || 'AE',
    };
    dpBotName.textContent = s.botNickname || CFG.botName;

    const avSrc = s.avatarMode === 'custom'
      ? s.customAvatarUrl
      : s.avatarMode === 'server'
        ? data.guild.iconUrl
        : '';
    if (avSrc && /^https?:\\/\\//i.test(avSrc)) {
      dpAvatarImg.src = avSrc;
      dpAvatarImg.style.display = 'block';
      dpAvatarEmoji.style.display = 'none';
    } else {
      dpAvatarImg.style.display = 'none';
      dpAvatarEmoji.style.display = 'grid';
    }

    if (s.mention === 'everyone') { dpMention.textContent = '@everyone'; dpMention.style.display = 'inline-block'; }
    else if (s.mention === 'here') { dpMention.textContent = '@here'; dpMention.style.display = 'inline-block'; }
    else if (/^\\d{17,20}$/.test(s.mention)) {
      const r = data.roles.find((x) => x.id === s.mention);
      dpMention.textContent = '@' + (r ? r.name : 'role');
      dpMention.style.display = 'inline-block';
    } else {
      dpMention.style.display = 'none';
    }

    dpEmbed.style.borderRightColor = /^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#5d4037';
    dpTitle.textContent = applyTpl(s.adhanTitle || 'حان الآن موعد صلاة {prayer} {emoji}', vars);
    const descTxt = applyTpl(s.customMessage || '', vars).trim();
    dpDesc.textContent = descTxt;
    dpDesc.style.display = descTxt ? 'block' : 'none';
    dpCurVal.textContent = vars.time;
    dpNextVal.textContent = vars.nextTime;

    const thSrc = s.thumbnailMode === 'custom'
      ? s.thumbnailUrl
      : s.thumbnailMode === 'server'
        ? data.guild.iconUrl
        : '';
    if (thSrc && /^https?:\\/\\//i.test(thSrc)) {
      dpThumb.src = thSrc;
      dpThumb.style.display = 'block';
    } else {
      dpThumb.style.display = 'none';
    }

    if (s.imageUrl && /^https?:\\/\\//i.test(s.imageUrl)) {
      dpImg.src = s.imageUrl;
      dpImg.style.display = 'block';
    } else {
      dpImg.style.display = 'none';
    }

    dpFooter.textContent = footerWithCredit(s.embedFooter, vars.city, vars.country);
  }

  // ── Channel & Mention ──
  const chSelect = el('select');
  chSelect.appendChild(el('option', { value: '', text: '— بدون قناة (إيقاف التنبيهات التلقائية) —' }));
  for (const ch of data.channels) {
    const opt = el('option', { value: ch.id, text: '# ' + ch.name });
    if (ch.id === s.channelId) opt.selected = true;
    chSelect.appendChild(opt);
  }
  chSelect.addEventListener('change', () => { s.channelId = chSelect.value; });

  const mentionSelect = el('select');
  for (const [val, txt] of [['none', 'بدون منشن'], ['everyone', '@everyone'], ['here', '@here']]) {
    const opt = el('option', { value: val, text: txt });
    if (val === s.mention) opt.selected = true;
    mentionSelect.appendChild(opt);
  }
  for (const r of data.roles) {
    const opt = el('option', { value: r.id, text: '@' + r.name });
    if (r.id === s.mention) opt.selected = true;
    mentionSelect.appendChild(opt);
  }
  mentionSelect.addEventListener('change', () => { s.mention = mentionSelect.value; updatePreview(); });

  // ── Location & Method ──
  const cityInput = el('input', { type: 'text', value: s.city, placeholder: 'Abu Dhabi' });
  cityInput.addEventListener('input', () => { s.city = cityInput.value; updatePreview(); });
  const countryInput = el('input', { type: 'text', value: s.country, placeholder: 'AE', maxlength: '2' });
  countryInput.addEventListener('input', () => { s.country = countryInput.value.toUpperCase(); countryInput.value = s.country; updatePreview(); });
  const methodSelect = el('select');
  for (const m of CFG.methods) {
    const opt = el('option', { value: m.id, text: m.label });
    if (m.id === String(s.method)) opt.selected = true;
    methodSelect.appendChild(opt);
  }
  methodSelect.addEventListener('change', () => { s.method = methodSelect.value; });

  const timingsBar = el('div', { class: 'timings-bar' });
  function renderTimings(timings) {
    liveTimings = timings || liveTimings;
    timingsBar.innerHTML = '';
    if (!timings) return;
    for (const p of CFG.prayers) {
      timingsBar.appendChild(el('div', { class: 'tbox' }, [
        el('div', { class: 'name', text: p.emoji + ' ' + p.ar }),
        el('div', { class: 'val', text: timings[p.key] || '--:--' }),
      ]));
    }
    updatePreview();
  }
  renderTimings(data.timings);

  // ── Prayer chips ──
  const chipsWrap = el('div', { class: 'prayer-chips' });
  for (const p of CFG.prayers) {
    const chip = el('button', {
      type: 'button',
      class: 'chip ' + (s.prayers.includes(p.key) ? 'active' : ''),
      text: p.emoji + ' ' + p.ar,
    });
    chip.addEventListener('click', () => {
      if (s.prayers.includes(p.key)) {
        s.prayers = s.prayers.filter((x) => x !== p.key);
        chip.classList.remove('active');
      } else {
        s.prayers.push(p.key);
        chip.classList.add('active');
      }
    });
    chipsWrap.appendChild(chip);
  }

  // ── Minutes ──
  const preMinInput = el('input', { type: 'number', min: '1', max: '60', value: String(s.preMinutes) });
  preMinInput.addEventListener('input', () => { s.preMinutes = Number(preMinInput.value); });
  const afterMinInput = el('input', { type: 'number', min: '1', max: '120', value: String(s.afterMinutes) });
  afterMinInput.addEventListener('input', () => { s.afterMinutes = Number(afterMinInput.value); });

  // ── Bot Profile Customization ──
  const nickInput = el('input', { type: 'text', maxlength: '32', value: s.botNickname || '', placeholder: 'اتركه فارغاً للاسم الافتراضي' });
  nickInput.addEventListener('input', () => { s.botNickname = nickInput.value; updatePreview(); });

  const bioInput = el('textarea', { maxlength: '190', placeholder: 'نبذة اختيارية للبوت داخل هذا السيرفر...' });
  bioInput.value = s.botBio || '';
  bioInput.addEventListener('input', () => { s.botBio = bioInput.value; });

  const avatarModeSelect = el('select');
  for (const [v, t] of [['server', 'نسخ أيقونة السيرفر تلقائياً'], ['custom', 'رابط صورة مخصص'], ['default', 'الأيقونة الافتراضية للبوت']]) {
    const opt = el('option', { value: v, text: t });
    if (v === (s.avatarMode || 'server')) opt.selected = true;
    avatarModeSelect.appendChild(opt);
  }
  const customAvatarInput = el('input', { type: 'url', value: s.customAvatarUrl || '', placeholder: 'https://... صورة PNG/GIF' });
  const customAvatarWrap = el('label', { class: 'field', style: s.avatarMode === 'custom' ? '' : 'display:none;' }, [
    el('span', { text: 'رابط الأيقونة المخصصة' }), customAvatarInput,
  ]);
  avatarModeSelect.addEventListener('change', () => {
    s.avatarMode = avatarModeSelect.value;
    s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server';
    customAvatarWrap.style.display = s.avatarMode === 'custom' ? 'block' : 'none';
    updatePreview();
  });
  customAvatarInput.addEventListener('input', () => { s.customAvatarUrl = customAvatarInput.value.trim(); updatePreview(); });

  const bannerModeSelect = el('select');
  for (const [v, t] of [['server', 'نسخ بانر السيرفر تلقائياً'], ['custom', 'رابط صورة مخصص'], ['default', 'البانر الافتراضي للبوت']]) {
    const opt = el('option', { value: v, text: t });
    if (v === (s.bannerMode || 'server')) opt.selected = true;
    bannerModeSelect.appendChild(opt);
  }
  const customBannerInput = el('input', { type: 'url', value: s.customBannerUrl || '', placeholder: 'https://... صورة بانر PNG/GIF' });
  const customBannerWrap = el('label', { class: 'field', style: s.bannerMode === 'custom' ? '' : 'display:none;' }, [
    el('span', { text: 'رابط البانر المخصص' }), customBannerInput,
  ]);
  bannerModeSelect.addEventListener('change', () => {
    s.bannerMode = bannerModeSelect.value;
    s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server';
    customBannerWrap.style.display = s.bannerMode === 'custom' ? 'block' : 'none';
  });
  customBannerInput.addEventListener('input', () => { s.customBannerUrl = customBannerInput.value.trim(); });

  // ── Full Embed Customization ──
  const colorPicker = el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#5d4037' });
  const colorText = el('input', { type: 'text', value: s.embedColor || '#5d4037', maxlength: '7', placeholder: '#5d4037' });
  colorPicker.addEventListener('input', () => { s.embedColor = colorPicker.value; colorText.value = colorPicker.value; updatePreview(); });
  colorText.addEventListener('input', () => {
    s.embedColor = colorText.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(s.embedColor)) colorPicker.value = s.embedColor;
    updatePreview();
  });

  const titleInput = el('input', { type: 'text', maxlength: '200', value: s.adhanTitle || 'حان الآن موعد صلاة {prayer} {emoji}' });
  titleInput.addEventListener('input', () => { s.adhanTitle = titleInput.value; updatePreview(); });

  const msgInput = el('textarea', { maxlength: '400', placeholder: 'رسالة اختيارية تظهر داخل إيمبد الأذان...' });
  msgInput.value = s.customMessage || '';
  msgInput.addEventListener('input', () => { s.customMessage = msgInput.value; updatePreview(); });

  const footerInput = el('input', { type: 'text', maxlength: '120', value: s.embedFooter || '', placeholder: 'مثال: سيرفر المسجد (يضاف مع Made by Misty)' });
  footerInput.addEventListener('input', () => { s.embedFooter = footerInput.value; updatePreview(); });

  const thumbModeSelect = el('select');
  for (const [v, t] of [['server', 'أيقونة السيرفر'], ['custom', 'رابط صورة مصغّرة مخصص'], ['none', 'بدون صورة مصغّرة']]) {
    const opt = el('option', { value: v, text: t });
    if (v === (s.thumbnailMode || 'server')) opt.selected = true;
    thumbModeSelect.appendChild(opt);
  }
  const thumbUrlInput = el('input', { type: 'url', value: s.thumbnailUrl || '', placeholder: 'https://...' });
  const thumbUrlWrap = el('label', { class: 'field', style: s.thumbnailMode === 'custom' ? '' : 'display:none;' }, [
    el('span', { text: 'رابط الصورة المصغّرة المخصصة' }), thumbUrlInput,
  ]);
  thumbModeSelect.addEventListener('change', () => {
    s.thumbnailMode = thumbModeSelect.value;
    thumbUrlWrap.style.display = s.thumbnailMode === 'custom' ? 'block' : 'none';
    updatePreview();
  });
  thumbUrlInput.addEventListener('input', () => { s.thumbnailUrl = thumbUrlInput.value.trim(); updatePreview(); });

  const imgInput = el('input', { type: 'url', value: s.imageUrl || '', placeholder: 'https://... صورة أو GIF (اختياري)' });
  imgInput.addEventListener('input', () => { s.imageUrl = imgInput.value.trim(); updatePreview(); });

  dpEmbed.appendChild(el('div', { class: 'dp-embed-top' }, [
    el('div', { style: 'flex:1;min-width:0;' }, [
      dpTitle,
      dpDesc,
      el('div', { class: 'dp-fields' }, [
        el('div', {}, [dpNextName, dpNextVal]),
        el('div', {}, [dpCurName, dpCurVal]),
      ]),
    ]),
    dpThumb,
  ]));
  dpEmbed.appendChild(dpImg);
  dpEmbed.appendChild(dpFooter);

  const previewCard = el('div', { class: 'card full' }, [
    el('h3', { text: '👁️ معاينة مباشرة لرسالة الأذان في Discord' }),
    el('div', { class: 'discord-preview' }, [
      el('div', { class: 'dp-head' }, [
        dpAvatarImg,
        dpAvatarEmoji,
        el('div', {}, [dpBotName, el('span', { class: 'dp-app', text: 'APP' })]),
      ]),
      dpMention,
      dpEmbed,
    ]),
  ]);

  const sections = el('div', { class: 'section-grid' }, [
    previewCard,
    el('div', { class: 'card' }, [
      el('h3', { text: '📢 القناة والمنشن والصلوات' }),
      el('label', { class: 'field' }, [el('span', { text: 'روم تنبيهات الصلاة والأذكار' }), chSelect]),
      el('label', { class: 'field' }, [el('span', { text: 'من يتم منشنه عند الأذان (الأذان فقط)' }), mentionSelect]),
      el('h3', { style: 'margin-top:18px;', text: '🕌 الصلوات المفعّلة' }),
      chipsWrap,
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '📍 الموقع وطريقة الحساب' }),
      el('div', { class: 'row2' }, [
        el('label', { class: 'field' }, [el('span', { text: 'المدينة (بالإنجليزي)' }), cityInput]),
        el('label', { class: 'field' }, [el('span', { text: 'رمز الدولة (حرفين)' }), countryInput]),
      ]),
      el('label', { class: 'field' }, [el('span', { text: 'طريقة حساب المواقيت' }), methodSelect]),
      timingsBar,
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '⏰ التنبيهات والأذكار' }),
      makeToggle('تذكير قبل الأذان', 'رسالة تذكيرية بدون منشن قبل وقت الصلاة', s.preReminder, (v) => { s.preReminder = v; }),
      makeToggle('تنبيه وقت الأذان', 'إرسال إيمبد الأذان مع المنشن المحدد', s.adhan, (v) => { s.adhan = v; }),
      makeToggle('إرفاق صوت الأذان', 'إرسال ملف adhan.mp3 مع تنبيه الأذان', s.adhanAudio, (v) => { s.adhanAudio = v; }),
      makeToggle('أذكار ما بعد الصلاة', 'إرسال الأذكار تلقائياً بعد الأذان', s.afterPrayer, (v) => { s.afterPrayer = v; }),
      makeToggle('أذكار الصباح', 'تُرسل تلقائياً بعد صلاة الفجر', s.morning, (v) => { s.morning = v; }),
      makeToggle('أذكار المساء', 'تُرسل تلقائياً بعد صلاة العصر', s.evening, (v) => { s.evening = v; }),
      el('div', { class: 'row2', style: 'margin-top:12px;' }, [
        el('label', { class: 'field' }, [el('span', { text: 'دقائق قبل الأذان' }), preMinInput]),
        el('label', { class: 'field' }, [el('span', { text: 'دقائق بعد الأذان للأذكار' }), afterMinInput]),
      ]),
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '🤖 هوية ومظهر البوت في السيرفر' }),
      el('label', { class: 'field' }, [el('span', { text: 'اسم البوت داخل هذا السيرفر (Nickname)' }), nickInput]),
      el('label', { class: 'field' }, [el('span', { text: 'نبذة البوت في السيرفر (Bio — اختياري)' }), bioInput]),
      el('label', { class: 'field' }, [el('span', { text: 'مصدر أيقونة البوت' }), avatarModeSelect]),
      customAvatarWrap,
      el('label', { class: 'field' }, [el('span', { text: 'مصدر بانر البوت' }), bannerModeSelect]),
      customBannerWrap,
      el('button', {
        type: 'button',
        class: 'btn btn-ghost',
        text: '🔄 تطبيق الأيقونة والبانر والاسم الآن',
        onclick: async (ev) => {
          const btn = ev.currentTarget;
          btn.disabled = true;
          try {
            await api('/api/guilds/' + encodeURIComponent(guildId) + '/settings', {
              method: 'POST',
              body: JSON.stringify(s),
            });
            const r = await api('/api/guilds/' + encodeURIComponent(guildId) + '/profile-sync', { method: 'POST' });
            toast(r.message || 'تم تحديث مظهر البوت بنجاح!');
          } catch (err) {
            toast('❌ ' + err.message, true);
          } finally {
            btn.disabled = false;
          }
        },
      }),
    ]),
    el('div', { class: 'card full' }, [
      el('h3', { text: '🎨 تخصيص كامل لرسالة وإيمبد الأذان' }),
      el('div', { class: 'row2' }, [
        el('label', { class: 'field' }, [el('span', { text: 'عنوان الأذان' }), titleInput]),
        el('label', { class: 'field' }, [
          el('span', { text: 'لون الإيمبد (Hex)' }),
          el('div', { class: 'color-row' }, [colorPicker, colorText]),
        ]),
      ]),
      el('div', { class: 'hint' }, [
        'متغيرات جاهزة للعنوان والرسالة: ',
        el('code', { class: 'inline', text: '{prayer}' }), ' ',
        el('code', { class: 'inline', text: '{emoji}' }), ' ',
        el('code', { class: 'inline', text: '{time}' }), ' ',
        el('code', { class: 'inline', text: '{next}' }), ' ',
        el('code', { class: 'inline', text: '{nextTime}' }), ' ',
        el('code', { class: 'inline', text: '{city}' }),
      ]),
      el('label', { class: 'field' }, [el('span', { text: 'رسالة إضافية / دعاء داخل الإيمبد (اختياري)' }), msgInput]),
      el('div', { class: 'row2' }, [
        el('label', { class: 'field' }, [el('span', { text: 'نص التذييل (Footer)' }), footerInput]),
        el('label', { class: 'field' }, [el('span', { text: 'الصورة المصغّرة (Thumbnail)' }), thumbModeSelect]),
      ]),
      thumbUrlWrap,
      el('label', { class: 'field' }, [el('span', { text: 'صورة / GIF كبيرة أسفل الإيمبد (اختياري)' }), imgInput]),
    ]),
  ]);

  const saveBtn = el('button', {
    type: 'button',
    class: 'btn btn-gold',
    text: '💾 حفظ كل الإعدادات',
    onclick: async () => {
      saveBtn.disabled = true;
      try {
        const res = await api('/api/guilds/' + encodeURIComponent(guildId) + '/settings', {
          method: 'POST',
          body: JSON.stringify(s),
        });
        renderTimings(res.timings);
        toast('✅ تم حفظ كل إعدادات السيرفر بنجاح!');
      } catch (err) {
        toast('❌ ' + err.message, true);
      } finally {
        saveBtn.disabled = false;
      }
    },
  });

  const testBtn = el('button', {
    type: 'button',
    class: 'btn btn-primary',
    text: '🔔 إرسال تنبيه تجريبي',
    onclick: async () => {
      testBtn.disabled = true;
      try {
        await api('/api/guilds/' + encodeURIComponent(guildId) + '/test', { method: 'POST' });
        toast('✅ تم إرسال التنبيه التجريبي إلى القناة!');
      } catch (err) {
        toast('❌ ' + err.message, true);
      } finally {
        testBtn.disabled = false;
      }
    },
  });

  app.appendChild(sections);
  app.appendChild(el('div', { class: 'sticky-actions' }, [
    el('span', { style: 'color:var(--muted);font-size:13px;', text: 'أي تعديل يُطبّق فوراً على هذا السيرفر فقط • ' + CFG.credit }),
    el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;' }, [testBtn, saveBtn]),
  ]));

  updatePreview();
}

async function boot() {
  if (!CFG.configured) return renderNotConfigured();
  try {
    const me = await api('/api/me');
    ME = me.user;
    CSRF = me.csrfToken;
    renderUserArea();
    const match = location.pathname.match(/^\\/server\\/(\\d{17,20})$/);
    if (match) await renderGuildEditor(match[1]);
    else renderGuildList();
  } catch {
    renderLanding();
  }
}
boot();
</script>
</body>
</html>`;
}

function createDashboard({ client, settingsStore, scheduler, profileManager, env = process.env }) {
    const port = Number(env.PORT) || 3000;
    const host = (env.HOST || '0.0.0.0').trim();
    const rawBaseUrl = resolveDashboardBaseUrl(env, port);
    const clientSecret = (env.CLIENT_SECRET || '').trim();
    const clientId = (env.CLIENT_ID || '').trim();
    const isHttps = rawBaseUrl.startsWith('https://');
    const configured = Boolean(clientSecret);

    const sessions = new Map();        // sessionId -> { user, guilds, csrfToken, expiresAt }
    const lastTestByGuild = new Map(); // guildId -> timestamp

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
            PermissionFlagsBits.ChangeNickname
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

    function userOwnsGuildAccess(session, guildId) {
        const match = session.guilds.find((g) => g.id === guildId);
        return canManageGuild(match);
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

            // Prune expired sessions opportunistically
            if (sessions.size > 200) {
                const now = Date.now();
                for (const [k, v] of sessions.entries()) {
                    if (now > v.expiresAt) sessions.delete(k);
                }
            }

            // ── Railway Health Check ──
            if (req.method === 'GET' && p === '/health') {
                return sendJson(res, 200, {
                    ok: true,
                    credit: CREDIT_TEXT,
                    botReady: Boolean(client.user),
                    guilds: client.guilds?.cache?.size ?? 0,
                });
            }

            // ── Pages ──
            if (req.method === 'GET' && (p === '/' || /^\/server\/\d{17,20}$/.test(p))) {
                return sendHtml(res, 200, renderHtmlPage({
                    configured,
                    baseUrl: rawBaseUrl,
                    inviteUrl: buildInviteUrl(),
                    botName: client.user?.username || 'Prayer Bot',
                }));
            }

            // ── OAuth2 ──
            if (req.method === 'GET' && p === '/login') {
                if (!configured || !getAppId()) {
                    return redirect(res, '/');
                }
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
                        guilds,
                    },
                    csrfToken: session.csrfToken,
                });
            }

            // ── API: Guild endpoints ──
            const guildMatch = p.match(/^\/api\/guilds\/(\d{17,20})(?:\/(settings|test|profile-sync))?$/);
            if (guildMatch) {
                const session = getSession(req);
                if (!session) return sendJson(res, 401, { error: 'يرجى تسجيل الدخول' });

                const guildId = guildMatch[1];
                const action = guildMatch[2] || '';

                if (!isSnowflake(guildId) || !userOwnsGuildAccess(session, guildId)) {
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

                    const roles = [...guild.roles.cache.values()]
                        .filter((r) => r.id !== guild.id && !r.managed)
                        .sort((a, b) => (b.position ?? 0) - (a.position ?? 0))
                        .map((r) => ({ id: r.id, name: r.name }));

                    let timings = null;
                    let timezone = null;
                    try {
                        const pd = await getPrayerData(settings);
                        timings = pd.timings;
                        timezone = pd.timezone;
                    } catch {
                        // Keep page usable even if Aladhan is temporarily unreachable
                    }

                    return sendJson(res, 200, {
                        guild: {
                            id: guild.id,
                            name: guild.name,
                            iconUrl: guild.iconURL({ size: 128 }) || '',
                            bannerUrl: guild.bannerURL({ size: 1024 }) || '',
                        },
                        channels,
                        roles,
                        settings,
                        timings,
                        timezone,
                    });
                }

                // All POST actions require CSRF token
                if (req.method === 'POST' && !requireCsrf(req, session)) {
                    return sendJson(res, 403, { error: 'Invalid CSRF token' });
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
                    let timezone = null;
                    const locationChanged =
                        next.city !== prev.city ||
                        next.country !== prev.country ||
                        next.method !== prev.method;

                    try {
                        const pd = await getPrayerData(next, { force: locationChanged });
                        timings = pd.timings;
                        timezone = pd.timezone;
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

                    return sendJson(res, 200, { settings: saved, timings, timezone });
                }

                // POST /api/guilds/:id/test
                if (req.method === 'POST' && action === 'test') {
                    const last = lastTestByGuild.get(guildId) || 0;
                    if (Date.now() - last < TEST_COOLDOWN_MS) {
                        return sendJson(res, 429, { error: 'يرجى الانتظار 10 ثوانٍ قبل إرسال تجربة أخرى' });
                    }
                    const settings = settingsStore.get(guildId);
                    if (!settings.channelId) {
                        return sendJson(res, 400, { error: 'اختر قناة التنبيهات واحفظ الإعدادات أولاً' });
                    }
                    const { timings, timezone } = await getPrayerData(settings);
                    const prayerKey = getCurrentPrayer(timings, timezone);
                    await sendPrayerNotification({ client, channel: settings.channelId, prayerKey, timings, settings });
                    lastTestByGuild.set(guildId, Date.now());
                    return sendJson(res, 200, { ok: true });
                }

                // POST /api/guilds/:id/profile-sync
                if (req.method === 'POST' && action === 'profile-sync') {
                    const result = await profileManager.applyServerProfile(guild, { force: true });
                    if (result.error) {
                        return sendJson(res, 502, { error: result.error });
                    }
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
                    console.log(`🌐 لوحة التحكم (${CREDIT_TEXT}): ${rawBaseUrl} [listening on ${host}:${port}]${configured ? '' : ' (بحاجة لإضافة CLIENT_SECRET في المتغيرات)'}`);
                    resolve(server);
                });
            });
        },
        stop() {
            return new Promise((resolve) => server.close(() => resolve()));
        },
        url: rawBaseUrl,
        configured,
        server,
    };
}

module.exports = { createDashboard, resolveDashboardBaseUrl };
