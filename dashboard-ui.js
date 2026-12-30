// ─── MLJ-PARY-BOY v4 Luxury Glass UI (Made by MsTe) ────────
// Fixed RTL @mentions, crisp flag icons, 5 unique prayer themes,
// Ramadan/Eid/Occasions, Voice Adhan, Status Clock, Owner Activity Log.
const {
    APP_NAME,
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
    PRAYER_THEMES,
    METHODS,
    EMBED_PRESETS,
    DEFAULT_SETTINGS,
} = require('./options');
const { COUNTRIES } = require('./countries');

function renderHtmlPage({ configured, baseUrl, inviteUrl, botName, guildCount = 0 }) {
    const bootConfig = JSON.stringify({
        configured,
        baseUrl,
        inviteUrl,
        appName: APP_NAME,
        botName: botName || APP_NAME,
        credit: CREDIT_TEXT,
        guildCount,
        methods: METHODS,
        presets: EMBED_PRESETS,
        prayers: PRAYER_ORDER.map((k) => ({ key: k, ...PRAYERS[k] })),
        themes: PRAYER_THEMES,
        countries: COUNTRIES,
        defaults: DEFAULT_SETTINGS,
        logoUrl: '/assets/logo.jpg',
        bannerTwilight: '/assets/banner-twilight.jpg',
        bannerDawn: '/assets/banner-dawn.jpg',
        bannerDay: '/assets/banner-day.jpg',
        bannerAsr: '/assets/banner-asr.jpg',
        bannerMaghrib: '/assets/banner-maghrib.jpg',
        bannerRamadan: '/assets/banner-ramadan.jpg',
    }).replace(/</g, '\\u003c');

    const safeTitle = `${APP_NAME} — ${CREDIT_TEXT}`;
    const ogImg = `${baseUrl}/assets/banner-twilight.jpg`;

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<meta name="description" content="${APP_NAME} — مواقيت الصلاة، الأذان الصوتي، رمضان والأعياد، وأذكار لكل العالم. ${CREDIT_TEXT}">
<meta name="theme-color" content="#071020">
<meta property="og:title" content="${safeTitle}">
<meta property="og:image" content="${ogImg}">
<link rel="icon" type="image/jpeg" href="/assets/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;800;900&family=Tajawal:wght@500;700;800&family=Inter:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #050c18;
    --glass: rgba(9, 18, 36, 0.72);
    --line: rgba(235, 200, 108, 0.22);
    --line-soft: rgba(255, 255, 255, 0.1);
    --gold: #e5bf52;
    --gold-hi: #f8e29a;
    --emerald: #34d399;
    --text: #f7fafc;
    --muted: #a9bdd6;
    --danger: #f87171;
    --input: rgba(5, 11, 22, 0.78);
    --dc-bg: #313338;
    --dc-card: #2b2d31;
    --dc-text: #dbdee1;
    --radius: 20px;
    --shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; min-height: 100vh; }
  body {
    font-family: 'Tajawal', 'Cairo', 'Inter', system-ui, sans-serif;
    background: var(--bg); color: var(--text);
    display: flex; flex-direction: column; overflow-x: hidden;
  }
  .bg-scene {
    position: fixed; inset: 0; z-index: -2;
    background: url('/assets/banner-twilight.jpg') center 35% / cover no-repeat;
    transform: scale(1.02); filter: saturate(1.08);
  }
  .bg-scrim {
    position: fixed; inset: 0; z-index: -1;
    background:
      radial-gradient(900px 420px at 85% 0%, rgba(229,191,82,.14), transparent 60%),
      radial-gradient(800px 420px at 15% 5%, rgba(56,189,248,.14), transparent 58%),
      linear-gradient(180deg, rgba(5,12,26,.4) 0%, rgba(6,13,28,.7) 48%, rgba(5,11,22,.94) 100%);
    pointer-events: none;
  }
  .wrap { max-width: 1240px; width: 100%; margin: 0 auto; padding: 18px 20px 48px; flex: 1; }
  .flag-img { width: 18px; height: 13px; border-radius: 2px; object-fit: cover; vertical-align: -2px; display: inline-block; box-shadow: 0 0 0 1px rgba(255,255,255,.15); }
  header.topbar {
    position: sticky; top: 14px; z-index: 60;
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    padding: 10px 16px; border-radius: 999px;
    background: rgba(8, 17, 34, 0.74); border: 1px solid var(--line);
    backdrop-filter: blur(22px) saturate(1.4); box-shadow: 0 12px 40px rgba(0,0,0,.4);
    margin-bottom: 24px;
  }
  .brand { display: flex; align-items: center; gap: 11px; text-decoration: none; color: inherit; }
  .brand-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 1.5px solid rgba(248,226,154,.65); box-shadow: 0 0 20px rgba(229,191,82,.28); }
  .brand-txt { display: flex; flex-direction: column; line-height: 1.15; }
  .brand-txt strong { font-family: 'Inter', 'Cairo', sans-serif; font-size: 16px; font-weight: 800; letter-spacing: .5px; }
  .brand-txt small { font-size: 11px; font-weight: 700; color: var(--gold-hi); }
  .top-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .user-chip { display: inline-flex; align-items: center; gap: 8px; padding: 3px 12px 3px 5px; border-radius: 999px; background: rgba(255,255,255,.07); border: 1px solid var(--line-soft); font-size: 13px; font-weight: 700; }
  .owner-pill { background: linear-gradient(135deg, rgba(248,226,154,.24), rgba(229,191,82,.16)); border: 1px solid rgba(248,226,154,.5); color: var(--gold-hi); font-size: 11px; font-weight: 800; padding: 2px 9px; border-radius: 999px; }
  .avatar { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1.5px solid var(--gold); }
  .btn {
    border: 1px solid transparent; border-radius: 999px; padding: 10px 20px;
    font-family: inherit; font-weight: 800; font-size: 13.5px; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 7px; text-decoration: none; white-space: nowrap;
    transition: transform .14s ease, box-shadow .16s ease, background .15s ease;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); }
  .btn:disabled { opacity: .5; cursor: not-allowed; }
  .btn-sm { padding: 7px 14px; font-size: 12.5px; }
  .btn-gold { background: linear-gradient(135deg, #fbe8a6, #d9b044); color: #1c1502; box-shadow: 0 8px 28px rgba(229,191,82,.32); }
  .btn-primary { background: linear-gradient(135deg, #3ee0a6, #0f8f65); color: #031c13; box-shadow: 0 8px 26px rgba(52,211,153,.25); }
  .btn-glass { background: rgba(255,255,255,.08); color: var(--text); border-color: rgba(255,255,255,.18); backdrop-filter: blur(12px); }
  .btn-glass:hover:not(:disabled) { background: rgba(229,191,82,.14); border-color: rgba(229,191,82,.5); }
  .btn-danger { background: rgba(248,113,113,.14); color: #fecaca; border-color: rgba(248,113,113,.38); }
  .card { background: var(--glass); border: 1px solid var(--line); border-radius: var(--radius); padding: 20px; backdrop-filter: blur(22px) saturate(1.3); box-shadow: var(--shadow); }
  .card h3 { margin: 0 0 12px; font-size: 15.5px; font-weight: 800; color: var(--gold-hi); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .card h3 .sub { font-size: 12px; color: var(--muted); font-weight: 600; margin-right: auto; }
  .hero { text-align: center; padding: 38px 16px 28px; margin-bottom: 18px; }
  .hero-logo { width: 88px; height: 88px; border-radius: 50%; object-fit: cover; margin: 0 auto 12px; display: block; border: 2px solid rgba(248,226,154,.75); box-shadow: 0 0 46px rgba(229,191,82,.35); }
  .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 999px; font-size: 12px; font-weight: 800; background: rgba(9,18,36,.65); color: var(--gold-hi); border: 1px solid rgba(248,226,154,.45); margin-bottom: 12px; }
  .hero h1 { font-size: clamp(26px, 4.4vw, 44px); margin: 0 0 10px; font-weight: 900; text-shadow: 0 6px 28px rgba(0,0,0,.55); }
  .hero h1 span { background: linear-gradient(135deg, #fff3c4, #e5bf52); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .hero p { color: #dbe7f5; max-width: 600px; margin: 0 auto 22px; line-height: 1.75; font-size: 15.5px; }
  .hero-actions { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
  .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
  .stat { background: var(--glass); border: 1px solid var(--line); border-radius: 18px; padding: 15px; text-align: center; backdrop-filter: blur(20px); }
  .stat .num { font-family: 'Inter', 'Cairo', sans-serif; font-size: 24px; font-weight: 800; color: var(--gold-hi); }
  .stat .lbl { font-size: 12px; color: var(--muted); font-weight: 700; margin-top: 2px; }
  .demo-grid { display: grid; grid-template-columns: .95fr 1.15fr; gap: 18px; margin-bottom: 20px; align-items: start; }
  .feature-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
  .feat { background: var(--glass); border: 1px solid var(--line-soft); border-radius: 18px; padding: 18px; backdrop-filter: blur(18px); }
  .feat strong { display: block; font-size: 14.5px; margin-bottom: 4px; color: var(--gold-hi); }
  .feat small { color: var(--muted); font-size: 12.5px; line-height: 1.65; }
  .owner-banner { background: linear-gradient(135deg, rgba(229,191,82,.2), rgba(9,18,36,.82)); border: 1px solid rgba(248,226,154,.5); border-radius: 22px; padding: 18px 20px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .owner-banner h2 { margin: 0 0 2px; font-size: 19px; color: var(--gold-hi); font-weight: 900; }
  .guild-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(295px, 1fr)); gap: 14px; }
  .guild-card { display: flex; flex-direction: column; gap: 11px; }
  .guild-head { display: flex; align-items: center; gap: 12px; }
  .guild-icon { width: 52px; height: 52px; border-radius: 15px; object-fit: cover; flex-shrink: 0; background: #10203a; border: 1.5px solid var(--line); display: grid; place-items: center; font-weight: 900; color: var(--gold-hi); }
  .guild-name { font-weight: 800; font-size: 15.5px; }
  .meta-list { background: rgba(5,11,22,.55); border: 1px solid var(--line-soft); border-radius: 12px; padding: 9px 12px; font-size: 12px; color: var(--muted); display: grid; gap: 4px; }
  .meta-list b { color: var(--text); }
  .mono { font-family: 'Inter', monospace; direction: ltr; unicode-bidi: isolate; display: inline-block; }
  .pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 999px; }
  .pill-ok { background: rgba(52,211,153,.16); color: #86f5c9; border: 1px solid rgba(52,211,153,.35); }
  .pill-off { background: rgba(229,191,82,.14); color: var(--gold-hi); border: 1px solid rgba(229,191,82,.35); }
  .editor-hero { position: relative; overflow: hidden; border-radius: 22px; border: 1px solid rgba(248,226,154,.35); padding: 20px 22px; margin-bottom: 16px; background: var(--glass); display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  .editor-hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .28; z-index: 0; }
  .editor-hero-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(6,13,26,.88), rgba(6,13,26,.65)); z-index: 1; }
  .editor-hero > *:not(.editor-hero-bg):not(.editor-hero-scrim) { position: relative; z-index: 2; }
  .editor-id { display: flex; align-items: center; gap: 14px; }
  .editor-id h2 { margin: 0; font-size: 21px; font-weight: 900; }
  .editor-meta { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 5px; }
  .tabs { display: flex; gap: 7px; overflow-x: auto; padding: 6px; background: rgba(8,17,34,.78); border: 1px solid var(--line); border-radius: 999px; margin-bottom: 18px; backdrop-filter: blur(18px); }
  .tab-btn { border: 1px solid transparent; border-radius: 999px; padding: 9px 15px; background: transparent; color: var(--muted); font-family: inherit; font-weight: 800; font-size: 13px; cursor: pointer; white-space: nowrap; }
  .tab-btn.active { background: linear-gradient(135deg, rgba(248,226,154,.24), rgba(52,211,153,.16)); color: var(--gold-hi); border-color: rgba(248,226,154,.48); }
  .tab-pane { display: none; }
  .tab-pane.active { display: block; }
  .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .split { display: grid; grid-template-columns: 1.05fr .95fr; gap: 16px; align-items: start; }
  .sticky-col { position: sticky; top: 90px; }
  label.field { display: block; margin-bottom: 12px; }
  label.field > span { display: block; font-size: 12px; color: var(--muted); margin-bottom: 5px; font-weight: 700; }
  input[type="text"], input[type="number"], input[type="url"], input[type="search"], input[type="time"], select, textarea { width: 100%; padding: 9px 12px; border-radius: 11px; border: 1px solid rgba(255,255,255,.14); background: var(--input); color: var(--text); font-family: inherit; font-size: 13.5px; }
  textarea { resize: vertical; min-height: 68px; }
  input:focus, select:focus, textarea:focus { outline: none; border-color: var(--gold); }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .color-row { display: flex; gap: 8px; align-items: center; }
  input[type="color"] { width: 48px; height: 39px; padding: 2px; border-radius: 9px; border: 1px solid var(--line); background: var(--input); cursor: pointer; flex-shrink: 0; }
  .toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,.07); }
  .toggle-row:last-child { border-bottom: 0; }
  .toggle-row .meta strong { display: block; font-size: 13.5px; }
  .toggle-row .meta small { color: var(--muted); font-size: 11.5px; }
  .switch { position: relative; width: 46px; height: 25px; flex-shrink: 0; }
  .switch input { opacity: 0; width: 0; height: 0; }
  .slider { position: absolute; inset: 0; border-radius: 999px; cursor: pointer; background: rgba(255,255,255,.18); transition: .2s; }
  .slider::before { content: ""; position: absolute; width: 19px; height: 19px; border-radius: 50%; top: 3px; right: 3px; background: #fff; transition: .2s; }
  .switch input:checked + .slider { background: var(--emerald); }
  .switch input:checked + .slider::before { transform: translateX(-21px); }
  .chip-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 6px 0 11px; }
  .chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,.14); background: rgba(5,11,22,.62); color: var(--text); cursor: pointer; font-family: inherit; font-size: 12px; font-weight: 700; }
  .chip.active { border-color: var(--gold); background: rgba(229,191,82,.2); color: var(--gold-hi); }
  .swatch { display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px; border-radius: 999px; border: 1px solid rgba(255,255,255,.14); background: rgba(5,11,22,.6); color: var(--text); cursor: pointer; font-family: inherit; font-size: 12px; font-weight: 700; }
  .swatch i { width: 13px; height: 13px; border-radius: 50%; display: inline-block; }
  .swatch.active { border-color: var(--gold-hi); background: rgba(229,191,82,.18); }
  .banner-gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin: 7px 0 12px; }
  .bg-tile { position: relative; border-radius: 11px; overflow: hidden; cursor: pointer; border: 2px solid rgba(255,255,255,.12); background: #0a1426; height: 64px; display: flex; align-items: flex-end; justify-content: center; padding: 4px; color: #fff; font-family: inherit; font-size: 11px; font-weight: 800; }
  .bg-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .8; }
  .bg-tile span { position: relative; z-index: 1; text-shadow: 0 2px 6px rgba(0,0,0,.95); }
  .bg-tile.active { border-color: var(--gold-hi); box-shadow: 0 0 14px rgba(229,191,82,.35); }
  .country-btn { width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 12px; background: var(--input); border: 1px solid rgba(255,255,255,.16); color: var(--text); font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
  .country-pop { display: none; margin-top: 8px; background: rgba(7,14,28,.96); border: 1px solid var(--line); border-radius: 14px; padding: 10px; }
  .country-pop.open { display: block; }
  .country-list { max-height: 230px; overflow-y: auto; margin-top: 8px; display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 6px; }
  .country-opt { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 10px; border: 1px solid transparent; background: rgba(255,255,255,.04); color: var(--text); font-family: inherit; font-size: 12.5px; cursor: pointer; text-align: right; }
  .country-opt.selected { background: rgba(52,211,153,.2); border-color: var(--emerald); }
  .countdown-card { background: linear-gradient(135deg, rgba(229,191,82,.16), rgba(9,18,36,.78)); border: 1px solid rgba(248,226,154,.4); border-radius: 20px; padding: 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
  .countdown-clock { font-family: 'Inter', monospace; font-size: 34px; font-weight: 800; color: var(--gold-hi); direction: ltr; unicode-bidi: isolate; }
  .timings-bar { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
  .tbox { background: rgba(5,11,22,.65); border: 1px solid var(--line-soft); border-radius: 13px; padding: 12px 6px; text-align: center; }
  .tbox.next { border-color: var(--gold-hi); background: rgba(229,191,82,.14); }
  .tbox .name { font-size: 11.5px; color: var(--muted); font-weight: 700; }
  .tbox .val { font-family: 'Inter', monospace; font-size: 15.5px; font-weight: 800; color: var(--gold-hi); margin-top: 3px; }
  .offset-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .offset-cell { text-align: center; background: rgba(5,11,22,.6); border: 1px solid var(--line-soft); border-radius: 11px; padding: 8px 6px; }
  .offset-cell span { display: block; font-size: 11.5px; color: var(--muted); font-weight: 700; margin-bottom: 5px; }
  .offset-cell input { text-align: center; padding: 5px; font-weight: 800; }
  .occ-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
  .occ-card { background: rgba(5,11,22,.58); border: 1px solid var(--line-soft); border-radius: 14px; padding: 12px 14px; }
  .occ-card b { display: block; color: var(--gold-hi); font-size: 14px; }
  .occ-card small { color: var(--muted); font-size: 12px; }
  /* ── Authentic Discord Preview (Fixed LTR @mention & APP badge!) ── */
  .dc-box { background: var(--dc-bg); border-radius: 16px; padding: 16px; border: 1px solid rgba(255,255,255,.1); box-shadow: 0 18px 46px rgba(0,0,0,.45); }
  .dc-head { display: flex; align-items: center; gap: 10px; margin-bottom: 7px; }
  .dc-avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .dc-head-meta { display: flex; align-items: center; gap: 6px; direction: ltr; unicode-bidi: isolate; }
  .dc-name { font-weight: 800; font-size: 15px; color: #fff; }
  .dc-app { background: #5865f2; color: #fff; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 4px; direction: ltr; }
  .dc-time { font-size: 11px; color: #949ba4; }
  .dc-mention { direction: ltr; unicode-bidi: isolate; color: #c9cdfb; background: rgba(88,101,242,.32); padding: 1px 7px; border-radius: 4px; font-size: 13px; font-weight: 700; display: inline-block; margin-bottom: 7px; }
  .dc-embed { background: var(--dc-card); border-right: 4px solid var(--gold); border-radius: 8px; padding: 14px 15px; }
  .dc-author { font-size: 12.5px; font-weight: 700; color: #f2f3f5; margin-bottom: 5px; display: flex; align-items: center; gap: 6px; }
  .dc-top { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
  .dc-title { font-weight: 900; font-size: 15px; color: #fff; margin-bottom: 6px; }
  .dc-desc { font-size: 12.5px; color: var(--dc-text); margin-bottom: 9px; white-space: pre-wrap; line-height: 1.6; border-right: 2px solid rgba(255,255,255,.22); padding-right: 9px; }
  .dc-fields { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
  .dc-fn { font-size: 11.5px; font-weight: 800; color: #f2f3f5; }
  .dc-fv { font-size: 15px; font-weight: 800; color: var(--dc-text); font-family: 'Inter', 'Cairo', sans-serif; }
  .dc-fv small { display: block; font-size: 11px; font-weight: 600; color: #949ba4; }
  .dc-thumb { width: 68px; height: 68px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
  .dc-img { width: 100%; max-height: 205px; object-fit: cover; border-radius: 8px; margin-top: 10px; display: block; }
  .dc-footer { font-size: 11.5px; color: #949ba4; margin-top: 9px; display: flex; align-items: center; gap: 6px; }
  .dc-btn-row { margin-top: 9px; }
  .dc-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 4px; background: #4e5058; color: #fff; font-size: 12px; font-weight: 700; }
  .pc { background: #111214; border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,.12); }
  .pc-banner { height: 128px; background: #0d1d3a; }
  .pc-banner img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .pc-body { padding: 0 18px 18px; }
  .pc-avatar { width: 78px; height: 78px; border-radius: 50%; object-fit: cover; border: 5px solid #111214; margin-top: -39px; display: block; }
  .pc-name { font-size: 18px; font-weight: 900; color: #fff; margin-top: 8px; }
  .pc-bio { font-size: 13px; color: #c4c8cf; margin-top: 5px; }
  .copy-row { display: flex; gap: 8px; align-items: center; background: var(--input); border: 1px solid rgba(255,255,255,.12); border-radius: 12px; padding: 5px 7px 5px 12px; margin-bottom: 10px; }
  .copy-row code { flex: 1; font-size: 12px; color: var(--gold-hi); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; text-align: left; }
  .cmd-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .cmd-table td { padding: 8px 6px; border-bottom: 1px solid rgba(255,255,255,.07); }
  .cmd-table tr:last-child td { border-bottom: 0; }
  code.inline { background: rgba(0,0,0,.45); padding: 2px 7px; border-radius: 6px; color: var(--gold-hi); font-size: 12px; direction: ltr; unicode-bidi: isolate; display: inline-block; }
  .sticky-actions { position: sticky; bottom: 14px; z-index: 50; margin-top: 20px; background: rgba(7,15,30,.92); border: 1px solid rgba(248,226,154,.45); border-radius: 999px; padding: 10px 18px; backdrop-filter: blur(20px); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .dirty-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--emerald); display: inline-block; }
  .dirty-dot.unsaved { background: var(--gold-hi); }
  .toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); padding: 11px 22px; border-radius: 999px; font-weight: 800; font-size: 13px; z-index: 999; display: none; }
  .toast.ok { background: #0f5139; color: #eafff5; border: 1px solid var(--emerald); }
  .toast.err { background: #641919; color: #ffecec; border: 1px solid var(--danger); }
  footer.credit { margin-top: 22px; padding: 16px; text-align: center; border-top: 1px solid var(--line); color: var(--muted); font-size: 12.5px; background: rgba(5,11,22,.75); display: flex; align-items: center; justify-content: center; gap: 10px; }
  footer.credit img { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; }
  footer.credit strong { color: var(--gold-hi); font-family: 'Inter', sans-serif; }
  @media (max-width: 960px) {
    .demo-grid, .split, .grid-2 { grid-template-columns: 1fr; }
    .sticky-col { position: static; }
    .timings-bar { grid-template-columns: repeat(3, 1fr); }
    .stats-row { grid-template-columns: repeat(2, 1fr); }
    .banner-gallery { grid-template-columns: repeat(2, 1fr); }
    header.topbar, .tabs, .sticky-actions { border-radius: 20px; }
  }
  @media (max-width: 600px) {
    .row2 { grid-template-columns: 1fr; }
    .timings-bar { grid-template-columns: repeat(2, 1fr); }
    .offset-grid { grid-template-columns: repeat(3, 1fr); }
  }
</style>
</head>
<body>
<div class="bg-scene"></div>
<div class="bg-scrim"></div>
<div id="toast" class="toast"></div>
<div class="wrap">
  <header class="topbar">
    <a class="brand" href="/">
      <img class="brand-logo" src="/assets/logo.jpg" alt="${APP_NAME}">
      <div class="brand-txt"><strong>${APP_NAME}</strong><small>✨ ${CREDIT_TEXT}</small></div>
    </a>
    <div id="topActions" class="top-actions"></div>
  </header>
  <main id="app"></main>
</div>
<footer class="credit">
  <img src="/assets/logo.jpg" alt=""><span>${APP_NAME}</span><span>•</span><strong>${CREDIT_TEXT}</strong>
</footer>
<script>
const CFG = ${bootConfig};
let ME = null, CSRF = '', countdownTimer = null;

function el(tag, attrs = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch === null || ch === undefined || ch === false) continue;
    n.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
  }
  return n;
}
function flagEl(code) {
  const cc = String(code || '').toLowerCase();
  if (!/^[a-z]{2}$/.test(cc)) return el('span', { text: '🌍' });
  return el('img', { class: 'flag-img', src: 'https://flagcdn.com/24x18/' + cc + '.png', alt: code });
}
function toast(msg, err = false) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'toast ' + (err ? 'err' : 'ok'); t.style.display = 'block';
  clearTimeout(window.__tt); window.__tt = setTimeout(() => { t.style.display = 'none'; }, 3400);
}
async function copyText(txt, lbl = 'تم النسخ!') {
  try { await navigator.clipboard.writeText(txt); toast('✅ ' + lbl); }
  catch {
    const ta = el('textarea', { style: 'position:fixed;opacity:0;' }); ta.value = txt;
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    toast('✅ ' + lbl);
  }
}
async function api(url, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (opts.method && opts.method !== 'GET') { headers['Content-Type'] = 'application/json'; headers['X-CSRF-Token'] = CSRF; }
  const res = await fetch(url, { credentials: 'same-origin', ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  return data;
}
function findCountry(code) { return CFG.countries.find((c) => c.code === String(code || '').toUpperCase()) || null; }
function cityAr(code, en) {
  const c = findCountry(code);
  const hit = c?.cities?.find((x) => x.en.toLowerCase() === String(en || '').toLowerCase());
  return hit ? hit.ar : (en || '');
}
function applyTpl(tpl, v) {
  return String(tpl || '').replace(/\\{prayer\\}/g, v.prayer).replace(/\\{emoji\\}/g, v.emoji).replace(/\\{time\\}/g, v.time).replace(/\\{next\\}/g, v.next).replace(/\\{nextTime\\}/g, v.nextTime).replace(/\\{city\\}/g, v.city).replace(/\\{country\\}/g, v.country);
}
function footerCredit(custom, fallback) {
  const base = String(custom || '').trim() || fallback;
  return base.toLowerCase().includes('mste') ? base : (base + ' • ' + CFG.credit);
}
function bannerForMode(mode, prayerKey, customUrl) {
  const map = { twilight: CFG.bannerTwilight, dawn: CFG.bannerDawn, day: CFG.bannerDay, asr: CFG.bannerAsr, maghrib: CFG.bannerMaghrib, ramadan: CFG.bannerRamadan };
  if (mode === 'none') return '';
  if (mode === 'custom') return customUrl || '';
  if (map[mode]) return map[mode];
  const theme = CFG.themes[prayerKey] || CFG.themes.Isha;
  return '/assets/' + theme.banner;
}
function makeCopyRow(url, lbl) {
  return el('div', { class: 'copy-row' }, [el('code', { text: url }), el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📋 نسخ', onclick: () => copyText(url, lbl) })]);
}
function makeToggle(label, hint, checked, onChange) {
  const inp = el('input', { type: 'checkbox' }); inp.checked = Boolean(checked);
  inp.addEventListener('change', () => onChange(inp.checked));
  return el('div', { class: 'toggle-row' }, [
    el('div', { class: 'meta' }, [el('strong', { text: label }), hint ? el('small', { text: hint }) : null]),
    el('label', { class: 'switch' }, [inp, el('span', { class: 'slider' })]),
  ]);
}

function renderTopActions() {
  const b = document.getElementById('topActions'); b.innerHTML = '';
  b.appendChild(el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '🔗 مشاركة', onclick: () => copyText(CFG.baseUrl, 'تم نسخ رابط الموقع!') }));
  if (CFG.inviteUrl) b.appendChild(el('a', { class: 'btn btn-primary btn-sm', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ أضف البوت' }));
  if (ME) {
    b.appendChild(el('div', { class: 'user-chip' }, [
      ME.avatarUrl ? el('img', { class: 'avatar', src: ME.avatarUrl, alt: '' }) : null,
      el('span', { text: ME.username }),
      ME.isBotOwner ? el('span', { class: 'owner-pill', text: '👑 المالك' }) : null,
    ]));
    b.appendChild(el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: 'خروج', onclick: async () => { await api('/logout', { method: 'POST' }).catch(() => {}); location.href = '/'; } }));
  } else if (CFG.configured) {
    b.appendChild(el('a', { class: 'btn btn-gold btn-sm', href: '/login', text: '🔐 دخول بـ Discord' }));
  }
}

/* ── Home / Landing Page ── */
function renderLanding() {
  const app = document.getElementById('app'); app.innerHTML = '';
  const actions = [];
  if (CFG.configured) actions.push(el('a', { class: 'btn btn-gold', href: '/login', text: '🔐 دخول والتحكم' }));
  if (CFG.inviteUrl) actions.push(el('a', { class: 'btn btn-primary', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ إضافة البوت' }));
  actions.push(el('button', { type: 'button', class: 'btn btn-glass', text: '📋 نسخ الرابط', onclick: () => copyText(CFG.baseUrl) }));

  app.appendChild(el('section', { class: 'hero' }, [
    el('img', { class: 'hero-logo', src: CFG.logoUrl, alt: CFG.appName }),
    el('div', { class: 'badge', text: '✨ ' + CFG.appName + ' • ' + CFG.credit }),
    el('h1', {}, ['بوت الصلاة ', el('span', { text: 'الأفخم على Discord' })]),
    el('p', { text: '220+ دولة • 5 ثيمات مختلفة لكل صلاة • رمضان والأعياد • الأذان الصوتي • سبحة تفاعلية.' }),
    el('div', { class: 'hero-actions' }, actions),
  ]));

  app.appendChild(el('div', { class: 'stats-row' }, [
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: String(CFG.guildCount || 0) }), el('div', { class: 'lbl', text: 'سيرفر متصل' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: CFG.countries.length + '+' }), el('div', { class: 'lbl', text: 'دولة' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: '24' }), el('div', { class: 'lbl', text: 'أمر Slash' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: '6' }), el('div', { class: 'lbl', text: 'خلفيات مساجد' })]),
  ]));

  let demoKey = 'Fajr', demoBanner = 'auto';
  const demoTimes = { Fajr: '05:32', Dhuhr: '12:24', Asr: '15:28', Maghrib: '17:48', Isha: '19:08' };
  const dcEmbed = el('div', { class: 'dc-embed' });

  function drawDemo() {
    const isRam = demoBanner === 'ramadan';
    const p = CFG.prayers.find((x) => x.key === demoKey) || CFG.prayers[0];
    const nIdx = (CFG.prayers.findIndex((x) => x.key === p.key) + 1) % CFG.prayers.length;
    const n = CFG.prayers[nIdx];
    const th = CFG.themes[p.key] || CFG.themes.Isha;
    dcEmbed.innerHTML = '';
    dcEmbed.style.borderRightColor = isRam ? '#e5bf52' : th.color;
    dcEmbed.appendChild(el('div', { class: 'dc-author' }, [flagEl('AE'), el('span', { text: isRam ? 'رمضان • دبي، الإمارات' : 'دبي، الإمارات' })]));
    dcEmbed.appendChild(el('div', { class: 'dc-top' }, [
      el('div', { style: 'flex:1;' }, [
        el('div', { class: 'dc-title', text: isRam ? '🌙 حان وقت الإفطار — المغرب' : ('✦ صلاة ' + p.ar + ' ' + p.emoji + ' ✦') }),
        el('div', { class: 'dc-desc', text: isRam ? 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ العُرُوقُ 🤲' : th.quoteAr }),
        el('div', { class: 'dc-fields' }, [
          el('div', {}, [el('div', { class: 'dc-fn', text: p.emoji + ' الآن • ' + p.ar }), el('div', { class: 'dc-fv', text: demoTimes[p.key] })]),
          el('div', {}, [el('div', { class: 'dc-fn', text: n.emoji + ' القادمة • ' + n.ar }), el('div', { class: 'dc-fv' }, [demoTimes[n.key], el('small', { text: 'عداد حي' })])]),
        ]),
      ]),
      el('img', { class: 'dc-thumb', src: CFG.logoUrl, alt: '' }),
    ]));
    dcEmbed.appendChild(el('img', { class: 'dc-img', src: isRam ? CFG.bannerRamadan : ('/assets/' + th.banner), alt: '' }));
    dcEmbed.appendChild(el('div', { class: 'dc-footer' }, [flagEl('AE'), el('span', { text: 'دبي، الإمارات • ' + CFG.credit })]));
  }

  const pRow = el('div', { class: 'chip-row' });
  [...CFG.prayers.map((p) => [p.key, p.emoji + ' ' + p.ar, 'auto']), ['Maghrib', '🌙 رمضان', 'ramadan']].forEach(([k, lbl, bn], i) => {
    const b = el('button', { type: 'button', class: 'chip' + (i === 0 ? ' active' : ''), text: lbl });
    b.addEventListener('click', () => { demoKey = k; demoBanner = bn; pRow.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); drawDemo(); });
    pRow.appendChild(b);
  });
  drawDemo();

  app.appendChild(el('section', { class: 'demo-grid' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🎨 كل صلاة لها لونها وصورتها' }),
      el('small', { style: 'color:var(--muted);font-weight:700;', text: 'اضغط وجرّب التبديل:' }),
      pRow,
      el('div', { style: 'margin-top:14px;' }, [
        el('small', { style: 'color:var(--muted);font-weight:700;display:block;margin-bottom:5px;', text: 'رابط الموقع:' }),
        makeCopyRow(CFG.baseUrl, 'تم نسخ الرابط!'),
      ]),
    ]),
    el('div', { class: 'dc-box' }, [
      el('div', { class: 'dc-head' }, [
        el('img', { class: 'dc-avatar', src: CFG.logoUrl, alt: '' }),
        el('div', { class: 'dc-head-meta' }, [el('span', { class: 'dc-name', text: CFG.botName }), el('span', { class: 'dc-app', text: 'APP' }), el('span', { class: 'dc-time', text: 'اليوم' })]),
      ]),
      el('div', { class: 'dc-mention', text: '@everyone' }),
      dcEmbed,
      el('div', { class: 'dc-btn-row' }, [el('span', { class: 'dc-btn', text: '⚙️ تعديل البوت' })]),
    ]),
  ]));

  app.appendChild(el('section', { class: 'feature-grid' }, [
    el('div', { class: 'feat' }, [el('strong', { text: '🌍 كل دول العالم' }), el('small', { text: 'إمارات الإمارات، مناطق السعودية، قطر، وكل الدول مع تجديد يومي.' })]),
    el('div', { class: 'feat' }, [el('strong', { text: '🌙 رمضان والأعياد' }), el('small', { text: 'إمساك، سحور، إفطار، عيد الفطر والأضحى، عرفة، عاشوراء، والأيام البيض.' })]),
    el('div', { class: 'feat' }, [el('strong', { text: '🔊 صوت وساعة توقيت' }), el('small', { text: 'أذان صوتي بالروم + قناة صوتية تعرض وقت الصلاة القادمة.' })]),
    el('div', { class: 'feat' }, [el('strong', { text: '📿 سبحة + 24 أمر' }), el('small', { text: '/panel و /tasbih و /ayah و /hadith و /qibla و /ramadan و /eid.' })]),
  ]));
}

/* ── Server List (+ Bot Owner Super-Panel & Recent Logs) ── */
function renderGuildList() {
  const app = document.getElementById('app'); app.innerHTML = '';

  if (ME.isBotOwner && Array.isArray(ME.ownerServers)) {
    const search = el('input', { type: 'search', style: 'max-width:260px;', placeholder: '🔍 بحث بالاسم / ID / المالك...' });
    let filter = 'all';
    const grid = el('div', { class: 'guild-grid' });

    function draw() {
      const q = search.value.trim().toLowerCase();
      const list = ME.ownerServers.filter((g) => {
        if (filter === 'configured' && !g.configured) return false;
        if (filter === 'unconfigured' && g.configured) return false;
        return !q || g.name.toLowerCase().includes(q) || g.id.includes(q) || (g.ownerName || '').toLowerCase().includes(q);
      });
      grid.innerHTML = '';
      list.forEach((g) => {
        const iconNode = g.iconUrl ? el('img', { class: 'guild-icon', src: g.iconUrl, alt: '' }) : el('div', { class: 'guild-icon', text: g.name.slice(0, 2) });
        grid.appendChild(el('div', { class: 'card guild-card' }, [
          el('div', { class: 'guild-head' }, [
            iconNode,
            el('div', { style: 'min-width:0;flex:1;' }, [el('div', { class: 'guild-name', text: g.name }), el('span', { class: 'pill ' + (g.configured ? 'pill-ok' : 'pill-off'), text: g.configured ? '● مفعّل' : '○ بدون قناة' })]),
          ]),
          el('div', { class: 'meta-list' }, [
            el('div', {}, ['🆔 ', el('b', { class: 'mono', text: g.id })]),
            el('div', {}, ['👑 المالك: ', el('b', { text: g.ownerName || '—' }), ' ', el('span', { class: 'mono', style: 'font-size:11px;', text: g.ownerId ? '(' + g.ownerId + ')' : '' })]),
            el('div', {}, ['👥 ', el('b', { text: String(g.memberCount ?? '—') }), ' • ', flagEl(g.country), ' ', el('b', { text: cityAr(g.country, g.city) }), ' • ', el('b', { text: g.channelName ? '#' + g.channelName : '—' })]),
          ]),
          el('div', { style: 'display:flex;gap:7px;' }, [
            el('a', { class: 'btn btn-gold btn-sm', style: 'flex:1;', href: '/server/' + g.id, text: '⚙️ تحكم' }),
            el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: 'ID', onclick: () => copyText(g.id, 'تم النسخ!') }),
            el('button', { type: 'button', class: 'btn btn-danger btn-sm', text: '🚪', onclick: async () => {
              if (!confirm('إخراج البوت من "' + g.name + '"؟')) return;
              try { await api('/api/guilds/' + g.id + '/leave', { method: 'POST' }); ME.ownerServers = ME.ownerServers.filter((x) => x.id !== g.id); draw(); toast('✅ تم الإخراج'); } catch (e) { toast('❌ ' + e.message, true); }
            } }),
          ]),
        ]));
      });
    }
    const fRow = el('div', { class: 'chip-row', style: 'margin:0;' });
    [['all', 'الكل (' + ME.ownerServers.length + ')'], ['configured', 'مفعّل'], ['unconfigured', 'بدون قناة']].forEach(([f, lbl]) => {
      const b = el('button', { type: 'button', class: 'chip' + (f === 'all' ? ' active' : ''), text: lbl });
      b.addEventListener('click', () => { filter = f; fRow.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); draw(); });
      fRow.appendChild(b);
    });
    search.addEventListener('input', draw); draw();

    app.appendChild(el('div', { class: 'owner-banner' }, [
      el('div', {}, [el('h2', { text: '👑 لوحة المالك — جميع السيرفرات' }), el('small', { text: 'تظهر لك وحدك فقط.' })]),
      el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;' }, [fRow, search]),
    ]));
    app.appendChild(grid);

    if (Array.isArray(ME.recentLogs) && ME.recentLogs.length) {
      const rows = ME.recentLogs.slice(0, 10).map((lg) => el('tr', {}, [
        el('td', { text: lg.ok ? '✅' : '❌' }),
        el('td', { style: 'font-weight:700;', text: lg.guild }),
        el('td', { text: lg.event }),
        el('td', { style: 'color:var(--muted);direction:ltr;text-align:left;', text: new Date(lg.at).toLocaleTimeString('en-GB') }),
      ]));
      app.appendChild(el('div', { class: 'card', style: 'margin-top:16px;' }, [
        el('h3', { text: '📜 آخر التنبيهات المرسلة' }),
        el('table', { class: 'cmd-table' }, rows),
      ]));
    }
    return;
  }

  const grid = el('div', { class: 'guild-grid' });
  ME.guilds.forEach((g) => {
    const iconNode = g.iconUrl ? el('img', { class: 'guild-icon', src: g.iconUrl, alt: '' }) : el('div', { class: 'guild-icon', text: g.name.slice(0, 2) });
    grid.appendChild(el('div', { class: 'card guild-card' }, [
      el('div', { class: 'guild-head' }, [iconNode, el('div', {}, [el('div', { class: 'guild-name', text: g.name }), el('span', { class: 'pill ' + (g.botPresent ? 'pill-ok' : 'pill-off'), text: g.botPresent ? '● مضاف' : '○ غير مضاف' })])]),
      g.botPresent ? el('a', { class: 'btn btn-primary', href: '/server/' + g.id, text: '⚙️ تحكم' }) : el('a', { class: 'btn btn-glass', href: g.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ أضف البوت' }),
    ]));
  });
  app.appendChild(el('h2', { style: 'margin:0 0 14px;', text: 'سيرفراتك' }));
  app.appendChild(grid);
}

/* ── Server Studio Editor (7 crisp tabs!) ── */
function computeNext(timings) {
  if (!timings) return null;
  const n = new Date(), cur = n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds();
  for (const p of CFG.prayers) {
    const t = timings[p.key]; if (!t) continue;
    const [h, m] = t.split(':').map(Number); const s = h * 3600 + m * 60;
    if (s > cur) return { prayer: p, diff: s - cur, time: t };
  }
  const f = CFG.prayers[0], [h, m] = (timings[f.key] || '05:00').split(':').map(Number);
  return { prayer: f, diff: 86400 - cur + h * 3600 + m * 60, time: timings[f.key] || '05:00' };
}
const fmtHMS = (t) => { const s = Math.max(0, Math.floor(t)); return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, '0')).join(':'); };

async function renderGuildEditor(guildId) {
  clearInterval(countdownTimer);
  const app = document.getElementById('app'); app.innerHTML = '';
  app.appendChild(el('div', { class: 'card', style: 'text-align:center;padding:42px;', text: '⏳ جاري التحميل...' }));

  let data;
  try { data = await api('/api/guilds/' + encodeURIComponent(guildId)); }
  catch (err) { app.innerHTML = ''; return app.appendChild(el('div', { class: 'card' }, [el('p', { style: 'color:#fecaca;', text: '❌ ' + err.message }), el('a', { class: 'btn btn-glass', href: '/', text: '← رجوع' })])); }

  const s = { ...CFG.defaults, ...data.settings, prayers: [...(data.settings.prayers || CFG.defaults.prayers)], offsets: { ...CFG.defaults.offsets, ...(data.settings.offsets || {}) } };
  let savedSnap = JSON.stringify(s);
  let liveTimings = data.timings, liveSunrise = data.sunrise, liveImsak = data.imsak, liveHijri = data.hijri, liveQibla = data.qibla, liveTz = data.timezone || '', liveOcc = data.occasions || [], liveRamadan = Boolean(data.inRamadan);
  let pvKey = 'Fajr';

  const dirtyDot = el('span', { class: 'dirty-dot' });
  const dirtyLbl = el('span', { style: 'font-size:12.5px;font-weight:700;color:var(--muted);', text: 'محفوظ • ' + CFG.credit });
  const markDirty = () => { const d = JSON.stringify(s) !== savedSnap; dirtyDot.className = 'dirty-dot' + (d ? ' unsaved' : ''); dirtyLbl.textContent = d ? 'غير محفوظ — Ctrl+S' : ('محفوظ • ' + CFG.credit); };

  const editUrl = CFG.baseUrl + '/server/' + guildId;
  app.innerHTML = '';
  app.appendChild(el('div', { class: 'editor-hero' }, [
    el('img', { class: 'editor-hero-bg', src: data.guild.bannerUrl || CFG.bannerTwilight, alt: '' }),
    el('div', { class: 'editor-hero-scrim' }),
    el('div', { class: 'editor-id' }, [
      data.guild.iconUrl ? el('img', { class: 'guild-icon', style: 'width:60px;height:60px;', src: data.guild.iconUrl, alt: '' }) : el('div', { class: 'guild-icon', style: 'width:60px;height:60px;', text: data.guild.name.slice(0, 2) }),
      el('div', {}, [
        el('h2', { text: data.guild.name }),
        el('div', { class: 'editor-meta' }, [
          el('span', { class: 'pill pill-ok', text: s.channelId ? '● مفعّل' : '○ اختر قناة' }),
          liveTz ? el('span', { class: 'pill pill-off', text: liveTz }) : null,
          data.isBotOwner ? el('span', { class: 'owner-pill mono', text: 'ID: ' + data.guild.id }) : null,
        ]),
      ]),
    ]),
    el('div', { style: 'display:flex;gap:8px;' }, [
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📋 الرابط', onclick: () => copyText(editUrl) }),
      el('a', { class: 'btn btn-glass btn-sm', href: '/', text: '← السيرفرات' }),
    ]),
  ]));

  const TABS = [
    ['overview', '📊 نظرة عامة'],
    ['location', '🌍 الدول والمناطق'],
    ['ramadan',  '🌙 رمضان والأعياد'],
    ['voice',    '🔊 الصوت والساعة'],
    ['embed',    '🎨 تصميم الإيمبد'],
    ['profile',  '🤖 شكل البوت'],
    ['links',    '⌨️ الأوامر'],
  ];
  const bar = el('nav', { class: 'tabs' }), panes = {};
  TABS.forEach(([id, lbl], i) => {
    const p = el('section', { class: 'tab-pane' + (i === 0 ? ' active' : '') }); panes[id] = p;
    const b = el('button', { type: 'button', class: 'tab-btn' + (i === 0 ? ' active' : ''), text: lbl });
    b.addEventListener('click', () => { bar.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active')); Object.values(panes).forEach((x) => x.classList.remove('active')); b.classList.add('active'); p.classList.add('active'); });
    bar.appendChild(b);
  });
  app.appendChild(bar); Object.values(panes).forEach((p) => app.appendChild(p));

  const dcAvatar = el('img', { class: 'dc-avatar', alt: '' });
  const dcName = el('span', { class: 'dc-name' });
  const dcMention = el('div', { class: 'dc-mention' });
  const dcEmbed = el('div', { class: 'dc-embed' });
  const dcBtnRow = el('div', { class: 'dc-btn-row' }, [el('span', { class: 'dc-btn', text: '⚙️ تعديل البوت' })]);
  const pcBanner = el('img', { alt: '', style: 'display:none;' });
  const pcAvatar = el('img', { class: 'pc-avatar', alt: '' });
  const pcName = el('div', { class: 'pc-name' });
  const pcBio = el('div', { class: 'pc-bio' });

  function updatePreviews() {
    const isEn = s.lang === 'en';
    const cObj = findCountry(s.country);
    const cLabel = isEn ? s.city : cityAr(s.country, s.city);
    const p = CFG.prayers.find((x) => x.key === pvKey) || CFG.prayers[0];
    const n = CFG.prayers[(CFG.prayers.indexOf(p) + 1) % CFG.prayers.length];
    const th = CFG.themes[p.key] || CFG.themes.Isha;
    const av = s.avatarMode === 'custom' ? (s.customAvatarUrl || CFG.logoUrl) : s.avatarMode === 'server' ? (data.guild.iconUrl || CFG.logoUrl) : CFG.logoUrl;
    const bn = s.bannerMode === 'custom' ? s.customBannerUrl : s.bannerMode === 'logo' ? CFG.bannerTwilight : s.bannerMode === 'server' ? (data.guild.bannerUrl || '') : '';
    dcAvatar.src = av; pcAvatar.src = av; dcName.textContent = s.botNickname || CFG.botName; pcName.textContent = dcName.textContent;
    pcBio.textContent = s.botBio || CFG.credit;
    if (bn) { pcBanner.src = bn; pcBanner.style.display = 'block'; } else pcBanner.style.display = 'none';

    if (s.mention === 'everyone') { dcMention.textContent = '@everyone'; dcMention.style.display = 'inline-block'; }
    else if (s.mention === 'here') { dcMention.textContent = '@here'; dcMention.style.display = 'inline-block'; }
    else if (/^\\d{17,20}$/.test(s.mention)) { const r = data.roles.find((x) => x.id === s.mention); dcMention.textContent = '@' + (r ? r.name : 'role'); dcMention.style.display = 'inline-block'; }
    else dcMention.style.display = 'none';

    const col = s.autoPrayerTheme !== false ? th.color : (/^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#e5bf52');
    dcEmbed.innerHTML = ''; dcEmbed.style.borderRightColor = col;
    const vars = { prayer: isEn ? p.en : p.ar, emoji: p.emoji, time: liveTimings?.[p.key] || '05:30', next: isEn ? n.en : n.ar, nextTime: liveTimings?.[n.key] || '12:20', city: cLabel, country: s.country };
    const title = applyTpl(s.adhanTitle || (isEn ? '{prayer} Prayer {emoji}' : 'صلاة {prayer} {emoji}'), vars);
    const thSrc = s.thumbnailMode === 'custom' ? s.thumbnailUrl : s.thumbnailMode === 'logo' ? CFG.logoUrl : s.thumbnailMode === 'server' ? data.guild.iconUrl : '';
    if (s.embedStyle !== 'minimal') dcEmbed.appendChild(el('div', { class: 'dc-author' }, [cObj ? flagEl(cObj.code) : null, el('span', { text: s.embedAuthor || cLabel })]));
    const left = el('div', { style: 'flex:1;min-width:0;' }, [
      el('div', { class: 'dc-title', text: s.embedStyle === 'luxury' ? ('✦ ' + title + ' ✦') : title }),
      el('div', { class: 'dc-desc', text: applyTpl(s.customMessage || '', vars).trim() || (isEn ? th.quoteEn : th.quoteAr) }),
      s.embedStyle !== 'minimal' ? el('div', { class: 'dc-fields' }, [
        el('div', {}, [el('div', { class: 'dc-fn', text: p.emoji + ' الآن • ' + vars.prayer }), el('div', { class: 'dc-fv', text: vars.time })]),
        el('div', {}, [el('div', { class: 'dc-fn', text: n.emoji + ' القادمة • ' + vars.next }), el('div', { class: 'dc-fv' }, [vars.nextTime, s.showCountdown !== false ? el('small', { text: 'عداد حي' }) : null])]),
      ]) : null,
    ]);
    dcEmbed.appendChild(el('div', { class: 'dc-top' }, [left, thSrc ? el('img', { class: 'dc-thumb', src: thSrc, alt: '' }) : null]));
    if (s.embedStyle !== 'minimal') {
      const bUrl = bannerForMode(s.embedBannerMode || 'auto', p.key, s.imageUrl);
      if (bUrl) dcEmbed.appendChild(el('img', { class: 'dc-img', src: bUrl, alt: '' }));
    }
    dcEmbed.appendChild(el('div', { class: 'dc-footer' }, [cObj ? flagEl(cObj.code) : null, el('span', { text: footerCredit(s.embedFooter, cLabel) })]));
    dcBtnRow.style.display = s.showDashboardButton ? 'block' : 'none';
    markDirty();
  }

  /* ── Overview ── */
  const nextLbl = el('div', { style: 'font-size:18px;font-weight:900;' });
  const nextSub = el('div', { style: 'font-size:12.5px;color:var(--muted);' });
  const clockEl = el('div', { class: 'countdown-clock', text: '--:--:--' });
  const ovTimings = el('div', { class: 'timings-bar' });
  const locBar = el('div', { class: 'timings-bar', style: 'margin-top:10px;' });
  const locMeta = el('div', { style: 'font-size:12.5px;color:var(--gold-hi);font-weight:700;margin-top:8px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;' });
  const occGrid = el('div', { class: 'occ-grid' });

  function renderTimingsUI() {
    const ni = computeNext(liveTimings);
    [ovTimings, locBar].forEach((b) => {
      b.innerHTML = ''; if (!liveTimings) return;
      CFG.prayers.forEach((p) => b.appendChild(el('div', { class: 'tbox' + (ni && ni.prayer.key === p.key ? ' next' : '') }, [el('div', { class: 'name', text: p.emoji + ' ' + p.ar }), el('div', { class: 'val', text: liveTimings[p.key] || '--:--' })])));
      b.appendChild(el('div', { class: 'tbox' }, [el('div', { class: 'name', text: liveRamadan ? '🌙 الإمساك' : '🌤️ الشروق' }), el('div', { class: 'val', text: (liveRamadan ? liveImsak : liveSunrise) || '--:--' })]));
    });
    const cObj = findCountry(s.country);
    locMeta.innerHTML = '';
    if (cObj) locMeta.appendChild(flagEl(cObj.code));
    locMeta.appendChild(el('span', { text: cityAr(s.country, s.city) + (liveTz ? ' • ' + liveTz : '') + (liveQibla ? ' • القبلة ' + liveQibla.degrees + '°' : '') + ' • يتجدد يومياً' }));
    occGrid.innerHTML = '';
    (liveOcc || []).forEach((o) => occGrid.appendChild(el('div', { class: 'occ-card' }, [el('b', { text: o.emoji + ' ' + o.title }), el('small', { text: (o.daysLeft === 0 ? 'اليوم!' : ('~ ' + o.daysLeft + ' يوم')) + ' • ' + o.hijriLabel })])));
  }
  const tickClock = () => { const ni = computeNext(liveTimings); if (!ni) return; nextLbl.textContent = '⏭️ ' + ni.prayer.ar + ' ' + ni.prayer.emoji; nextSub.textContent = ni.time + ' • ' + cityAr(s.country, s.city) + (liveHijri ? ' • ' + liveHijri.formattedAr : ''); clockEl.textContent = fmtHMS(ni.diff); };
  renderTimingsUI(); tickClock(); countdownTimer = setInterval(tickClock, 1000);

  async function quickSend(type, msg) {
    try { await api('/api/guilds/' + encodeURIComponent(guildId) + '/action', { method: 'POST', body: JSON.stringify({ type }) }); toast('✅ ' + msg); }
    catch (e) { toast('❌ ' + e.message, true); }
  }
  panes.overview.appendChild(el('div', { class: 'countdown-card' }, [el('div', {}, [nextLbl, nextSub]), clockEl]));
  panes.overview.appendChild(el('div', { class: 'card' }, [
    el('h3', {}, ['🕌 مواقيت اليوم', el('span', { class: 'sub', text: liveHijri?.formattedAr || '' })]),
    ovTimings,
    el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;' }, [
      el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: '🔔 تست أذان', onclick: () => quickSend('adhan', 'تم إرسال الأذان!') }),
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📅 جدول اليوم', onclick: () => quickSend('schedule', 'تم إرسال الجدول!') }),
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📿 أذكار', onclick: () => quickSend('adhkar', 'تم إرسال الأذكار!') }),
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📖 الكهف', onclick: () => quickSend('kahf', 'تم إرسال الكهف!') }),
    ]),
  ]));

  /* ── Location & Channel ── */
  const chSelect = el('select'); chSelect.appendChild(el('option', { value: '', text: '— بدون قناة —' }));
  data.channels.forEach((c) => { const o = el('option', { value: c.id, text: '# ' + c.name }); if (c.id === s.channelId) o.selected = true; chSelect.appendChild(o); });
  chSelect.addEventListener('change', () => { s.channelId = chSelect.value; markDirty(); });

  const mentionSelect = el('select');
  [['none', 'بدون'], ['everyone', '@everyone'], ['here', '@here']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.mention) o.selected = true; mentionSelect.appendChild(o); });
  data.roles.forEach((r) => { const o = el('option', { value: r.id, text: '@' + r.name }); if (r.id === s.mention) o.selected = true; mentionSelect.appendChild(o); });
  mentionSelect.addEventListener('change', () => { s.mention = mentionSelect.value; updatePreviews(); });

  const langSelect = el('select');
  [['ar', 'العربية'], ['en', 'English']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.lang) o.selected = true; langSelect.appendChild(o); });
  langSelect.addEventListener('change', () => { s.lang = langSelect.value; updatePreviews(); });

  const methodSelect = el('select');
  CFG.methods.forEach((m) => { const o = el('option', { value: m.id, text: m.label }); if (m.id === String(s.method)) o.selected = true; methodSelect.appendChild(o); });
  const schoolSelect = el('select');
  [['0', 'قياسي'], ['1', 'حنفي']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === String(s.school || '0')) o.selected = true; schoolSelect.appendChild(o); });
  const cityInput = el('input', { type: 'text', value: s.city });

  let pvId = 0;
  async function liveFetch() {
    const rid = ++pvId;
    try {
      const r = await fetch('/api/preview-timings?' + new URLSearchParams({ country: s.country, city: s.city, method: s.method, school: s.school || '0' }));
      if (!r.ok || rid !== pvId) return;
      const d = await r.json(); if (rid !== pvId) return;
      liveTimings = d.timings; liveSunrise = d.sunrise; liveImsak = d.imsak; liveHijri = d.hijri; liveQibla = d.qibla; liveTz = d.timezone; liveOcc = d.occasions || []; liveRamadan = Boolean(d.inRamadan);
      renderTimingsUI(); tickClock(); updatePreviews();
    } catch {}
  }
  methodSelect.addEventListener('change', () => { s.method = methodSelect.value; liveFetch(); markDirty(); });
  schoolSelect.addEventListener('change', () => { s.school = schoolSelect.value; liveFetch(); markDirty(); });
  cityInput.addEventListener('change', () => { s.city = cityInput.value.trim(); liveFetch(); markDirty(); });

  const cBtn = el('button', { type: 'button', class: 'country-btn' });
  const cPop = el('div', { class: 'country-pop' });
  const cSearch = el('input', { type: 'search', placeholder: '🔍 ابحث بين 220+ دولة أو مدينة...' });
  const cList = el('div', { class: 'country-list' });
  const cityChips = el('div', { class: 'chip-row' });

  function drawCBtn() {
    const c = findCountry(s.country); cBtn.innerHTML = '';
    cBtn.appendChild(el('span', { style: 'display:inline-flex;align-items:center;gap:8px;' }, [c ? flagEl(c.code) : null, el('span', { text: c ? (c.ar + ' (' + c.en + ')') : s.country })]));
    cBtn.appendChild(el('span', { style: 'color:var(--muted);font-size:12px;', text: '▾' }));
  }
  function drawCities() {
    cityChips.innerHTML = ''; const c = findCountry(s.country); if (!c) return;
    c.cities.forEach((ct) => {
      const b = el('button', { type: 'button', class: 'chip' + (s.city.toLowerCase() === ct.en.toLowerCase() ? ' active' : ''), text: ct.ar });
      b.addEventListener('click', () => { s.city = ct.en; cityInput.value = ct.en; drawCities(); liveFetch(); markDirty(); });
      cityChips.appendChild(b);
    });
  }
  function drawCList() {
    const q = cSearch.value.trim().toLowerCase(); cList.innerHTML = '';
    CFG.countries.filter((c) => !q || c.ar.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.cities.some((x) => x.ar.includes(q) || x.en.toLowerCase().includes(q))).forEach((c) => {
      const b = el('button', { type: 'button', class: 'country-opt' + (c.code === s.country ? ' selected' : '') }, [flagEl(c.code), el('span', { text: c.ar })]);
      b.addEventListener('click', () => { s.country = c.code; s.city = c.city; s.method = c.method; cityInput.value = c.city; methodSelect.value = c.method; cPop.classList.remove('open'); drawCBtn(); drawCities(); liveFetch(); markDirty(); });
      cList.appendChild(b);
    });
  }
  cBtn.addEventListener('click', () => { cPop.classList.toggle('open'); if (cPop.classList.contains('open')) { drawCList(); cSearch.focus(); } });
  cSearch.addEventListener('input', drawCList); cPop.appendChild(cSearch); cPop.appendChild(cList);
  drawCBtn(); drawCities();

  const pChips = el('div', { class: 'chip-row' });
  CFG.prayers.forEach((p) => {
    const b = el('button', { type: 'button', class: 'chip' + (s.prayers.includes(p.key) ? ' active' : ''), text: p.emoji + ' ' + p.ar });
    b.addEventListener('click', () => { if (s.prayers.includes(p.key)) { s.prayers = s.prayers.filter((x) => x !== p.key); b.classList.remove('active'); } else { s.prayers.push(p.key); b.classList.add('active'); } markDirty(); });
    pChips.appendChild(b);
  });
  const offGrid = el('div', { class: 'offset-grid' });
  CFG.prayers.forEach((p) => {
    const inp = el('input', { type: 'number', min: '-30', max: '30', value: String(s.offsets[p.key] || 0) });
    inp.addEventListener('input', () => { s.offsets[p.key] = Math.max(-30, Math.min(30, Math.round(Number(inp.value) || 0))); markDirty(); });
    offGrid.appendChild(el('div', { class: 'offset-cell' }, [el('span', { text: p.ar }), inp]));
  });

  panes.location.appendChild(el('div', { class: 'card', style: 'margin-bottom:14px;' }, [
    el('h3', { text: '🌍 الدولة والإمارة / المنطقة' }),
    el('div', { style: 'margin-bottom:10px;' }, [cBtn, cPop]),
    cityChips,
    el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'أو اكتب المدينة بالإنجليزي' }), cityInput]), el('label', { class: 'field' }, [el('span', { text: 'طريقة الحساب' }), methodSelect])]),
    locBar, locMeta,
  ]));
  panes.location.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '📢 القناة والمنشن' }),
      el('label', { class: 'field' }, [el('span', { text: 'القناة' }), chSelect]),
      el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'المنشن' }), mentionSelect]), el('label', { class: 'field' }, [el('span', { text: 'اللغة' }), langSelect])]),
      el('label', { class: 'field' }, [el('span', { text: 'المذهب' }), schoolSelect]),
    ]),
    el('div', { class: 'card' }, [el('h3', { text: '🕌 الصلوات وتعديل الدقائق' }), pChips, offGrid]),
  ]));

  /* ── Ramadan, Eid & Islamic Year ── */
  const suhoorInp = el('input', { type: 'number', min: '5', max: '90', value: String(s.suhoorMinutes || 30) });
  suhoorInp.addEventListener('input', () => { s.suhoorMinutes = Number(suhoorInp.value); markDirty(); });
  const dailyTime = el('input', { type: 'time', value: s.dailyScheduleTime || '00:05' });
  dailyTime.addEventListener('input', () => { s.dailyScheduleTime = dailyTime.value; markDirty(); });
  const preMin = el('input', { type: 'number', min: '1', max: '60', value: String(s.preMinutes || 10) });
  preMin.addEventListener('input', () => { s.preMinutes = Number(preMin.value); markDirty(); });
  panes.ramadan.appendChild(el('div', { class: 'card', style: 'margin-bottom:14px;' }, [
    el('h3', {}, ['🗓️ المناسبات القادمة', el('span', { class: 'sub', text: 'تقريبي حسب الرؤية • ' + (liveHijri?.formattedAr || '') })]),
    occGrid,
  ]));
  panes.ramadan.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🌙 رمضان والصيام' }),
      makeToggle('وضع رمضان التلقائي', 'الإمساك + السحور + دعاء الإفطار', s.ramadanMode !== false, (v) => { s.ramadanMode = v; markDirty(); }),
      makeToggle('تهاني الأعياد والمناسبات', 'رمضان، العيدين، عرفة، عاشوراء، السنة الجديدة', s.autoOccasions !== false, (v) => { s.autoOccasions = v; markDirty(); }),
      makeToggle('تذكير الأيام البيض (13-14-15)', '', Boolean(s.whiteDaysReminder), (v) => { s.whiteDaysReminder = v; markDirty(); }),
      makeToggle('تذكير صيام الإثنين والخميس', '', Boolean(s.monThuFasting), (v) => { s.monThuFasting = v; markDirty(); }),
      el('label', { class: 'field', style: 'margin-top:10px;' }, [el('span', { text: 'تذكير السحور قبل الفجر (دقائق)' }), suhoorInp]),
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '⏰ التذكيرات والأذكار' }),
      makeToggle('تذكير قبل الأذان', '', s.preReminder, (v) => { s.preReminder = v; markDirty(); }),
      makeToggle('أذكار ما بعد الصلاة', '', s.afterPrayer, (v) => { s.afterPrayer = v; markDirty(); }),
      makeToggle('أذكار الصباح والمساء', '', s.morning, (v) => { s.morning = v; s.evening = v; markDirty(); }),
      makeToggle('سورة الكهف الجمعة', '', s.fridayKahf !== false, (v) => { s.fridayKahf = v; markDirty(); }),
      makeToggle('نشر جدول اليوم تلقائياً', '', Boolean(s.dailySchedule), (v) => { s.dailySchedule = v; markDirty(); }),
      el('div', { class: 'row2', style: 'margin-top:10px;' }, [el('label', { class: 'field' }, [el('span', { text: 'قبل الأذان (د)' }), preMin]), el('label', { class: 'field' }, [el('span', { text: 'وقت الجدول اليومي' }), dailyTime])]),
    ]),
  ]));

  /* ── Voice Adhan & Live Status Clock ── */
  const vcSelect = el('select'); vcSelect.appendChild(el('option', { value: '', text: '— بدون روم صوتي —' }));
  (data.voiceChannels || []).forEach((c) => { const o = el('option', { value: c.id, text: '🔊 ' + c.name }); if (c.id === s.voiceChannelId) o.selected = true; vcSelect.appendChild(o); });
  vcSelect.addEventListener('change', () => { s.voiceChannelId = vcSelect.value; markDirty(); });

  const scSelect = el('select'); scSelect.appendChild(el('option', { value: '', text: '— بدون ساعة توقيت —' }));
  (data.voiceChannels || []).forEach((c) => { const o = el('option', { value: c.id, text: '🕒 ' + c.name }); if (c.id === s.statusChannelId) o.selected = true; scSelect.appendChild(o); });
  scSelect.addEventListener('change', () => { s.statusChannelId = scSelect.value; markDirty(); });

  panes.voice.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🔊 الأذان الصوتي داخل الروم' }),
      makeToggle('دخول الروم والأذان تلقائياً', data.voiceAvailable ? 'جاهز للعمل' : 'أعد النشر لتثبيت حزمة الصوت', Boolean(s.voiceAdhan), (v) => { s.voiceAdhan = v; markDirty(); }),
      makeToggle('إرفاق ملف adhan.mp3 مع الرسالة', '', s.adhanAudio !== false, (v) => { s.adhanAudio = v; markDirty(); }),
      el('label', { class: 'field' }, [el('span', { text: 'اختر الروم الصوتي' }), vcSelect]),
      el('div', { class: 'meta-list' }, [
        el('div', {}, ['حالة مكتبة الصوت: ', el('b', { text: data.voiceAvailable ? 'متاحة ✅' : 'غير مثبتة' })]),
        el('div', {}, ['ملف adhan.mp3: ', el('b', { text: data.hasAudioFile ? 'موجود ✅' : 'أضفه لمجلد المشروع' })]),
      ]),
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '🕒 قناة التوقيت الحية' }),
      el('small', { style: 'color:var(--muted);display:block;margin-bottom:12px;', text: 'يتحدث اسم الروم الصوتي تلقائياً كل 10 دقائق مثل: العصر • 15:25 (أو الإفطار برمضان).' }),
      el('label', { class: 'field' }, [el('span', { text: 'اختر قناة التوقيت' }), scSelect]),
    ]),
  ]));

  /* ── Embed Designer ── */
  const styleChips = el('div', { class: 'chip-row' });
  [['luxury', '✨ فاخر'], ['detailed', '📅 مفصّل'], ['minimal', '💎 مختصر'], ['classic', '🕰️ كلاسيكي']].forEach(([v, l]) => {
    const b = el('button', { type: 'button', class: 'chip' + ((s.embedStyle || 'luxury') === v ? ' active' : ''), text: l });
    b.addEventListener('click', () => { s.embedStyle = v; styleChips.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); updatePreviews(); });
    styleChips.appendChild(b);
  });
  const banGal = el('div', { class: 'banner-gallery' });
  const imgInput = el('input', { type: 'url', value: s.imageUrl || '', placeholder: 'https://...' });
  const imgWrap = el('label', { class: 'field', style: s.embedBannerMode === 'custom' ? '' : 'display:none;' }, [el('span', { text: 'رابط الصورة' }), imgInput]);
  imgInput.addEventListener('input', () => { s.imageUrl = imgInput.value.trim(); updatePreviews(); });
  [
    ['auto', '🔄 تلقائي (5)', CFG.bannerDawn], ['ramadan', '🌙 رمضان', CFG.bannerRamadan],
    ['dawn', '🌅 الفجر', CFG.bannerDawn], ['day', '☀️ الظهر', CFG.bannerDay],
    ['asr', '🌤️ العصر', CFG.bannerAsr], ['maghrib', '🌇 المغرب', CFG.bannerMaghrib],
    ['twilight', '🌃 العشاء', CFG.bannerTwilight], ['none', '🚫 بدون', ''],
  ].forEach(([mode, lbl, src]) => {
    const t = el('button', { type: 'button', class: 'bg-tile' + ((s.embedBannerMode || 'auto') === mode ? ' active' : '') }, [src ? el('img', { src, alt: '' }) : null, el('span', { text: lbl })]);
    t.addEventListener('click', () => { s.embedBannerMode = mode; banGal.querySelectorAll('.bg-tile').forEach((x) => x.classList.remove('active')); t.classList.add('active'); imgWrap.style.display = mode === 'custom' ? 'block' : 'none'; updatePreviews(); });
    banGal.appendChild(t);
  });

  const colorPicker = el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#e5bf52' });
  const colorText = el('input', { type: 'text', value: s.embedColor || '#e5bf52', maxlength: '7' });
  colorPicker.addEventListener('input', () => { s.autoPrayerTheme = false; s.embedColor = colorPicker.value; colorText.value = colorPicker.value; updatePreviews(); });
  colorText.addEventListener('input', () => { s.autoPrayerTheme = false; s.embedColor = colorText.value.trim(); if (/^#[0-9a-f]{6}$/i.test(s.embedColor)) colorPicker.value = s.embedColor; updatePreviews(); });
  const titleInput = el('input', { type: 'text', value: s.adhanTitle || '' }); titleInput.addEventListener('input', () => { s.adhanTitle = titleInput.value; updatePreviews(); });
  const msgInput = el('textarea', { placeholder: 'اختياري...' }); msgInput.value = s.customMessage || ''; msgInput.addEventListener('input', () => { s.customMessage = msgInput.value; updatePreviews(); });
  const footerInput = el('input', { type: 'text', value: s.embedFooter || '', placeholder: CFG.credit }); footerInput.addEventListener('input', () => { s.embedFooter = footerInput.value; updatePreviews(); });
  const thumbSelect = el('select');
  [['logo', 'الشعار'], ['server', 'أيقونة السيرفر'], ['custom', 'رابط'], ['none', 'بدون']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === (s.thumbnailMode || 'logo')) o.selected = true; thumbSelect.appendChild(o); });
  thumbSelect.addEventListener('change', () => { s.thumbnailMode = thumbSelect.value; updatePreviews(); });

  const pvRow = el('div', { class: 'chip-row' });
  CFG.prayers.forEach((p, i) => { const b = el('button', { type: 'button', class: 'chip' + (i === 0 ? ' active' : ''), text: p.emoji + ' ' + p.ar }); b.addEventListener('click', () => { pvKey = p.key; pvRow.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); updatePreviews(); }); pvRow.appendChild(b); });

  const banCustomBtn = el('button', { type: 'button', class: 'chip', text: '🔗 رابط صورة مخصصة' });
  banCustomBtn.addEventListener('click', () => { s.embedBannerMode = 'custom'; banGal.querySelectorAll('.bg-tile').forEach((x) => x.classList.remove('active')); imgWrap.style.display = 'block'; updatePreviews(); });
  panes.embed.appendChild(el('div', { class: 'split' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🎨 تصميم الإيمبد' }),
      styleChips, banGal, banCustomBtn, imgWrap,
      makeToggle('لون وصورة مختلفة لكل صلاة', 'فجر أزرق • ظهر ذهبي • عصر عنبري • مغرب غروب • عشاء ليلي', s.autoPrayerTheme !== false, (v) => { s.autoPrayerTheme = v; updatePreviews(); }),
      el('label', { class: 'field' }, [el('span', { text: 'لون ثابت (عند إيقاف التلقائي)' }), el('div', { class: 'color-row' }, [colorPicker, colorText])]),
      el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'العنوان' }), titleInput]), el('label', { class: 'field' }, [el('span', { text: 'الصورة المصغّرة' }), thumbSelect])]),
      el('label', { class: 'field' }, [el('span', { text: 'رسالة إضافية' }), msgInput]),
      el('label', { class: 'field' }, [el('span', { text: 'التذييل' }), footerInput]),
      makeToggle('الهجري', '', s.showHijriDate !== false, (v) => { s.showHijriDate = v; updatePreviews(); }),
      makeToggle('الشروق', '', Boolean(s.showSunrise), (v) => { s.showSunrise = v; updatePreviews(); }),
      makeToggle('زر لوحة التحكم', '', s.showDashboardButton !== false, (v) => { s.showDashboardButton = v; updatePreviews(); }),
    ]),
    el('div', { class: 'sticky-col' }, [
      el('div', { class: 'card' }, [
        el('h3', { text: '👁️ معاينة حية' }), pvRow,
        el('div', { class: 'dc-box' }, [
          el('div', { class: 'dc-head' }, [dcAvatar, el('div', { class: 'dc-head-meta' }, [dcName, el('span', { class: 'dc-app', text: 'APP' })])]),
          dcMention, dcEmbed, dcBtnRow,
        ]),
      ]),
    ]),
  ]));

  /* ── Profile ── */
  const nickInp = el('input', { type: 'text', maxlength: '32', value: s.botNickname || '', placeholder: 'الاسم الافتراضي' }); nickInp.addEventListener('input', () => { s.botNickname = nickInp.value; updatePreviews(); });
  const bioInp = el('textarea', { maxlength: '190', placeholder: 'نبذة البوت...' }); bioInp.value = s.botBio || ''; bioInp.addEventListener('input', () => { s.botBio = bioInp.value; updatePreviews(); });
  const avSel = el('select'); [['server', 'أيقونة السيرفر'], ['logo', 'شعار البوت'], ['custom', 'رابط مخصص'], ['default', 'الافتراضي']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.avatarMode) o.selected = true; avSel.appendChild(o); });
  avSel.addEventListener('change', () => { s.avatarMode = avSel.value; s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server'; updatePreviews(); });
  const bnSel = el('select'); [['server', 'بانر السيرفر'], ['logo', 'بانر المسجد'], ['custom', 'رابط مخصص'], ['default', 'الافتراضي']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.bannerMode) o.selected = true; bnSel.appendChild(o); });
  bnSel.addEventListener('change', () => { s.bannerMode = bnSel.value; s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server'; updatePreviews(); });
  panes.profile.appendChild(el('div', { class: 'split' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🤖 هوية البوت بالسيرفر' }),
      el('label', { class: 'field' }, [el('span', { text: 'الاسم' }), nickInp]),
      el('label', { class: 'field' }, [el('span', { text: 'النبذة' }), bioInp]),
      el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'الأيقونة' }), avSel]), el('label', { class: 'field' }, [el('span', { text: 'البانر' }), bnSel])]),
      el('button', { type: 'button', class: 'btn btn-primary', text: '🔄 تطبيق الآن', onclick: async () => { try { await api('/api/guilds/' + encodeURIComponent(guildId) + '/settings', { method: 'POST', body: JSON.stringify(s) }); const r = await api('/api/guilds/' + encodeURIComponent(guildId) + '/profile-sync', { method: 'POST' }); toast(r.message || 'تم!'); } catch (e) { toast('❌ ' + e.message, true); } } }),
    ]),
    el('div', { class: 'card' }, [el('h3', { text: '👁️ البطاقة' }), el('div', { class: 'pc' }, [el('div', { class: 'pc-banner' }, [pcBanner]), el('div', { class: 'pc-body' }, [pcAvatar, pcName, el('span', { class: 'dc-app', text: 'APP' }), pcBio])])]),
  ]));

  /* ── Commands ── */
  const tbl = el('table', { class: 'cmd-table' });
  [
    ['/panel', 'لوحة تحكم داخل دسكورد'], ['/setup', 'الإعدادات + بحث الدول والمدن'],
    ['/ramadan • /imsak', 'رمضان والإمساك والسحور والإفطار'], ['/eid • /events', 'الأعياد وتقويم السنة الهجرية'],
    ['/tasbih', 'سبحة تفاعلية بالأزرار'], ['/ayah • /hadith • /dua', 'آية وحديث ودعاء'],
    ['/prayertimes • /nextprayer', 'مواقيت اليوم والعدّاد'], ['/qibla • /hijri', 'القبلة والتاريخ الهجري'],
    ['/voiceadhan', 'الأذان الصوتي داخل الروم'], ['/azkar • /sabah • /masa • /kahf', 'الأذكار والكهف'],
    ['/info • /help', 'معلومات البوت ورابط الموقع'],
  ].forEach(([k, v]) => tbl.appendChild(el('tr', {}, [el('td', {}, [el('code', { class: 'inline', text: k })]), el('td', { style: 'color:var(--muted);', text: v })])));
  panes.links.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [el('h3', { text: '🔗 الروابط' }), makeCopyRow(editUrl, 'نسخ رابط السيرفر'), makeCopyRow(CFG.baseUrl, 'نسخ رابط الموقع'), CFG.inviteUrl ? makeCopyRow(CFG.inviteUrl, 'نسخ رابط الدعوة') : null]),
    el('div', { class: 'card' }, [el('h3', { text: '⌨️ الأوامر (24)' }), tbl]),
  ]));

  const saveBtn = el('button', {
    type: 'button', class: 'btn btn-gold', text: '💾 حفظ',
    onclick: async () => {
      saveBtn.disabled = true;
      try {
        const res = await api('/api/guilds/' + encodeURIComponent(guildId) + '/settings', { method: 'POST', body: JSON.stringify(s) });
        Object.assign(s, res.settings); s.prayers = [...res.settings.prayers]; s.offsets = { ...res.settings.offsets };
        savedSnap = JSON.stringify(s);
        if (res.timings) liveTimings = res.timings; if (res.sunrise) liveSunrise = res.sunrise; if (res.imsak) liveImsak = res.imsak;
        if (res.hijri) liveHijri = res.hijri; if (res.qibla) liveQibla = res.qibla; if (res.timezone) liveTz = res.timezone;
        renderTimingsUI(); tickClock(); updatePreviews(); toast('✅ تم الحفظ!');
      } catch (e) { toast('❌ ' + e.message, true); } finally { saveBtn.disabled = false; }
    },
  });
  app.appendChild(el('div', { class: 'sticky-actions' }, [
    el('div', { style: 'display:flex;align-items:center;gap:8px;' }, [dirtyDot, dirtyLbl]),
    el('div', { style: 'display:flex;gap:8px;' }, [el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: '🔔 تست', onclick: () => quickSend('adhan', 'تم!') }), saveBtn]),
  ]));
  updatePreviews();
  window.onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!saveBtn.disabled) saveBtn.click(); } };
}

async function boot() {
  if (!CFG.configured) { renderTopActions(); return renderLanding(); }
  try {
    const me = await api('/api/me'); ME = me.user; CSRF = me.csrfToken; renderTopActions();
    const m = location.pathname.match(/^\\/server\\/(\\d{17,20})$/);
    if (m) await renderGuildEditor(m[1]); else renderGuildList();
  } catch { renderTopActions(); renderLanding(); }
}
boot();
</script>
</body>
</html>`;
}

module.exports = { renderHtmlPage };
