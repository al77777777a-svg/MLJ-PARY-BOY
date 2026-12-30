// ─── MLJ-PARY-BOY Luxury Glass Dashboard UI (Made by MsTe) ─
const {
    APP_NAME,
    CREDIT_TEXT,
    PRAYERS,
    PRAYER_ORDER,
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
        countries: COUNTRIES,
        defaults: DEFAULT_SETTINGS,
        logoUrl: '/assets/logo.jpg',
        bannerTwilight: '/assets/banner-twilight.jpg',
        bannerDawn: '/assets/banner-dawn.jpg',
        bannerDay: '/assets/banner-day.jpg',
    }).replace(/</g, '\\u003c');

    const safeTitle = `${APP_NAME} — ${CREDIT_TEXT}`;
    const ogImg = `${baseUrl}/assets/banner-twilight.jpg`;

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<meta name="description" content="لوحة تحكم ${APP_NAME} الفاخرة لبوت مواقيت الصلاة والأذكار على Discord — أكثر من ${COUNTRIES.length} دولة بجميع الإمارات والمدن. ${CREDIT_TEXT}">
<meta name="theme-color" content="#071020">
<meta property="og:title" content="${safeTitle}">
<meta property="og:description" content="تحكم كامل ببوت الصلاة لكل سيرفر من المتصفح أو داخل دسكورد عبر /panel. ${CREDIT_TEXT}">
<meta property="og:image" content="${ogImg}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/jpeg" href="/assets/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Tajawal:wght@500;700;800&family=Inter:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #050c18;
    --glass: rgba(9, 18, 36, 0.72);
    --glass-strong: rgba(8, 16, 32, 0.9);
    --glass-soft: rgba(255, 255, 255, 0.045);
    --line: rgba(235, 200, 108, 0.22);
    --line-soft: rgba(255, 255, 255, 0.1);
    --gold: #e5bf52;
    --gold-hi: #f8e29a;
    --emerald: #34d399;
    --emerald-dk: #0f8a62;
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
    font-family: 'Tajawal', 'Cairo', 'Inter', system-ui, -apple-system, sans-serif;
    background: var(--bg);
    color: var(--text);
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
  }

  /* ── Full-Viewport Atmospheric Grand Mosque Background ── */
  .bg-scene {
    position: fixed; inset: 0; z-index: -2;
    background: url('/assets/banner-twilight.jpg') center 35% / cover no-repeat;
    transform: scale(1.02);
    filter: saturate(1.08) contrast(1.03);
  }
  .bg-scrim {
    position: fixed; inset: 0; z-index: -1;
    background:
      radial-gradient(900px 420px at 85% 0%, rgba(229,191,82,.14), transparent 60%),
      radial-gradient(800px 420px at 15% 5%, rgba(56,189,248,.14), transparent 58%),
      linear-gradient(180deg, rgba(5,12,26,.42) 0%, rgba(6,13,28,.72) 48%, rgba(5,11,22,.94) 100%);
    pointer-events: none;
  }

  .wrap { max-width: 1240px; width: 100%; margin: 0 auto; padding: 18px 20px 48px; flex: 1; }

  /* ── Frosted Floating Navbar ── */
  header.topbar {
    position: sticky; top: 14px; z-index: 60;
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    padding: 10px 16px; border-radius: 999px;
    background: rgba(8, 17, 34, 0.72);
    border: 1px solid var(--line);
    backdrop-filter: blur(22px) saturate(1.4);
    -webkit-backdrop-filter: blur(22px) saturate(1.4);
    box-shadow: 0 12px 40px rgba(0, 0, 0, .4);
    margin-bottom: 26px;
  }
  .brand { display: flex; align-items: center; gap: 11px; text-decoration: none; color: inherit; }
  .brand-logo {
    width: 42px; height: 42px; border-radius: 50%; object-fit: cover;
    border: 1.5px solid rgba(248, 226, 154, .65);
    box-shadow: 0 0 20px rgba(229, 191, 82, .28);
  }
  .brand-txt { display: flex; flex-direction: column; line-height: 1.15; }
  .brand-txt strong { font-family: 'Inter', 'Cairo', sans-serif; font-size: 16px; font-weight: 800; letter-spacing: .5px; }
  .brand-txt small { font-size: 11px; font-weight: 700; color: var(--gold-hi); letter-spacing: .3px; }
  .top-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .user-chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 3px 12px 3px 5px; border-radius: 999px;
    background: rgba(255,255,255,.07); border: 1px solid var(--line-soft);
    font-size: 13px; font-weight: 700;
  }
  .owner-pill {
    background: linear-gradient(135deg, rgba(248,226,154,.24), rgba(229,191,82,.16));
    border: 1px solid rgba(248,226,154,.5); color: var(--gold-hi);
    font-size: 11px; font-weight: 800; padding: 2px 9px; border-radius: 999px;
  }
  .avatar { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1.5px solid var(--gold); }

  /* ── Buttons ── */
  .btn {
    border: 1px solid transparent; border-radius: 999px; padding: 10px 20px;
    font-family: inherit; font-weight: 800; font-size: 13.5px; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    text-decoration: none; white-space: nowrap;
    transition: transform .14s ease, box-shadow .16s ease, background .15s ease, border-color .15s ease;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); }
  .btn:disabled { opacity: .5; cursor: not-allowed; }
  .btn-sm { padding: 7px 14px; font-size: 12.5px; }
  .btn-gold {
    background: linear-gradient(135deg, #fbe8a6, #d9b044);
    color: #1c1502;
    box-shadow: 0 8px 28px rgba(229, 191, 82, .32);
  }
  .btn-primary {
    background: linear-gradient(135deg, #3ee0a6, #0f8f65);
    color: #031c13;
    box-shadow: 0 8px 26px rgba(52, 211, 153, .25);
  }
  .btn-glass {
    background: rgba(255, 255, 255, 0.08); color: var(--text);
    border-color: rgba(255, 255, 255, 0.18);
    backdrop-filter: blur(12px);
  }
  .btn-glass:hover:not(:disabled) { background: rgba(229, 191, 82, .14); border-color: rgba(229, 191, 82, .5); }
  .btn-danger { background: rgba(248, 113, 113, .14); color: #fecaca; border-color: rgba(248, 113, 113, .38); }

  /* ── Glass Panel ── */
  .card {
    background: var(--glass);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 22px;
    backdrop-filter: blur(22px) saturate(1.3);
    -webkit-backdrop-filter: blur(22px) saturate(1.3);
    box-shadow: var(--shadow);
  }
  .card h3 {
    margin: 0 0 14px; font-size: 16px; font-weight: 800; color: var(--gold-hi);
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  }
  .card h3 .sub { font-size: 12px; color: var(--muted); font-weight: 600; margin-right: auto; }

  /* ── Clean Minimalist Hero over Mosque Vista ── */
  .hero {
    text-align: center;
    padding: 46px 20px 34px;
    margin-bottom: 22px;
  }
  .hero-logo {
    width: 92px; height: 92px; border-radius: 50%; object-fit: cover;
    margin: 0 auto 14px; display: block;
    border: 2px solid rgba(248, 226, 154, .75);
    box-shadow: 0 0 48px rgba(229, 191, 82, .35), 0 12px 36px rgba(0, 0, 0, .55);
  }
  .badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 15px; border-radius: 999px; font-size: 12px; font-weight: 800;
    background: rgba(9, 18, 36, 0.65); color: var(--gold-hi);
    border: 1px solid rgba(248, 226, 154, .45);
    backdrop-filter: blur(12px); margin-bottom: 14px;
  }
  .hero h1 {
    font-size: clamp(28px, 4.8vw, 48px);
    margin: 0 0 12px; font-weight: 900; line-height: 1.22;
    text-shadow: 0 6px 28px rgba(0, 0, 0, .55);
  }
  .hero h1 span {
    background: linear-gradient(135deg, #fff3c4, #e5bf52);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .hero p {
    color: #dbe7f5; max-width: 680px; margin: 0 auto 24px;
    line-height: 1.85; font-size: 16px;
    text-shadow: 0 2px 14px rgba(0, 0, 0, .55);
  }
  .hero-actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }

  .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }
  .stat {
    background: var(--glass); border: 1px solid var(--line); border-radius: 18px;
    padding: 16px; text-align: center; backdrop-filter: blur(20px);
  }
  .stat .num { font-family: 'Inter', 'Cairo', sans-serif; font-size: 25px; font-weight: 800; color: var(--gold-hi); }
  .stat .lbl { font-size: 12.5px; color: var(--muted); font-weight: 700; margin-top: 2px; }

  .demo-grid { display: grid; grid-template-columns: 1fr 1.15fr; gap: 18px; margin-bottom: 22px; align-items: start; }
  .feature-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(235px, 1fr)); gap: 14px; }
  .feat {
    background: var(--glass); border: 1px solid var(--line-soft); border-radius: 18px;
    padding: 20px; backdrop-filter: blur(18px);
    transition: transform .16s ease, border-color .16s ease;
  }
  .feat:hover { transform: translateY(-2px); border-color: rgba(229, 191, 82, .45); }
  .feat-ico { font-size: 26px; margin-bottom: 8px; }
  .feat strong { display: block; font-size: 15.5px; margin-bottom: 5px; color: var(--gold-hi); }
  .feat small { color: var(--muted); font-size: 13px; line-height: 1.7; display: block; }

  /* ── Owner Super-Panel & Server Grid ── */
  .owner-banner {
    background: linear-gradient(135deg, rgba(229, 191, 82, .2), rgba(9, 18, 36, .82));
    border: 1px solid rgba(248, 226, 154, .5);
    border-radius: 22px; padding: 20px 22px; margin-bottom: 18px;
    display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
    backdrop-filter: blur(20px);
  }
  .owner-banner h2 { margin: 0 0 4px; font-size: 20px; color: var(--gold-hi); font-weight: 900; }
  .owner-banner small { color: #dbe7f5; font-size: 13px; }
  .section-head {
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    margin-bottom: 16px;
  }
  .section-head h2 { margin: 0; font-size: 22px; color: var(--text); font-weight: 900; }
  .guild-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
  .guild-card {
    display: flex; flex-direction: column; gap: 12px;
    transition: transform .16s ease, border-color .16s ease;
  }
  .guild-card:hover { transform: translateY(-2px); border-color: rgba(248, 226, 154, .55); }
  .guild-head { display: flex; align-items: center; gap: 12px; }
  .guild-icon {
    width: 54px; height: 54px; border-radius: 16px; object-fit: cover; flex-shrink: 0;
    background: linear-gradient(135deg, #162a4b, #0c172b);
    border: 1.5px solid var(--line); display: grid; place-items: center; font-weight: 900; color: var(--gold-hi);
  }
  .guild-name { font-weight: 800; font-size: 16px; }
  .meta-list {
    background: rgba(5, 11, 22, 0.55); border: 1px solid var(--line-soft);
    border-radius: 12px; padding: 10px 12px; font-size: 12.5px; color: var(--muted);
    display: grid; gap: 5px;
  }
  .meta-list b { color: var(--text); font-weight: 700; }
  .mono { font-family: 'Inter', monospace; direction: ltr; display: inline-block; }
  .pill {
    display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 800;
    padding: 3px 10px; border-radius: 999px;
  }
  .pill-ok { background: rgba(52, 211, 153, .16); color: #86f5c9; border: 1px solid rgba(52, 211, 153, .35); }
  .pill-off { background: rgba(229, 191, 82, .14); color: var(--gold-hi); border: 1px solid rgba(229, 191, 82, .35); }

  /* ── Editor Header & Pills Tabs ── */
  .editor-hero {
    position: relative; overflow: hidden;
    border-radius: 24px; border: 1px solid rgba(248, 226, 154, .35);
    padding: 24px; margin-bottom: 18px;
    background: var(--glass); backdrop-filter: blur(20px);
    display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  }
  .editor-hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .28; z-index: 0; }
  .editor-hero-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(6,13,26,.88), rgba(6,13,26,.65)); z-index: 1; }
  .editor-hero > *:not(.editor-hero-bg):not(.editor-hero-scrim) { position: relative; z-index: 2; }
  .editor-id { display: flex; align-items: center; gap: 14px; }
  .editor-id h2 { margin: 0; font-size: 22px; font-weight: 900; }
  .editor-meta { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 6px; }

  .tabs {
    display: flex; gap: 8px; overflow-x: auto; padding: 7px;
    background: rgba(8, 17, 34, 0.78); border: 1px solid var(--line);
    border-radius: 999px; margin-bottom: 20px; backdrop-filter: blur(18px);
  }
  .tab-btn {
    border: 1px solid transparent; border-radius: 999px; padding: 10px 18px;
    background: transparent; color: var(--muted); font-family: inherit; font-weight: 800; font-size: 13.5px;
    cursor: pointer; white-space: nowrap; transition: all .15s;
  }
  .tab-btn:hover { color: var(--text); background: rgba(255,255,255,.06); }
  .tab-btn.active {
    background: linear-gradient(135deg, rgba(248, 226, 154, .24), rgba(52, 211, 153, .16));
    color: var(--gold-hi); border-color: rgba(248, 226, 154, .48);
  }
  .tab-pane { display: none; }
  .tab-pane.active { display: block; animation: rise .2s ease; }
  @keyframes rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

  .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
  .split { display: grid; grid-template-columns: 1.05fr .95fr; gap: 18px; align-items: start; }
  .sticky-col { position: sticky; top: 92px; }

  /* ── Form Controls ── */
  label.field { display: block; margin-bottom: 14px; }
  label.field > span { display: block; font-size: 12.5px; color: var(--muted); margin-bottom: 6px; font-weight: 700; }
  input[type="text"], input[type="number"], input[type="url"], input[type="search"], input[type="time"], select, textarea {
    width: 100%; padding: 10px 13px; border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, .14); background: var(--input);
    color: var(--text); font-family: inherit; font-size: 14px;
    transition: border-color .15s, box-shadow .15s;
  }
  textarea { resize: vertical; min-height: 76px; line-height: 1.65; }
  input:focus, select:focus, textarea:focus {
    outline: none; border-color: var(--gold);
    box-shadow: 0 0 0 3px rgba(229, 191, 82, .16);
  }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .color-row { display: flex; gap: 10px; align-items: center; }
  input[type="color"] { width: 52px; height: 42px; padding: 2px; border-radius: 10px; border: 1px solid var(--line); background: var(--input); cursor: pointer; flex-shrink: 0; }
  .toggle-row {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 12px 0; border-bottom: 1px solid rgba(255, 255, 255, .07);
  }
  .toggle-row:last-child { border-bottom: 0; }
  .toggle-row .meta strong { display: block; font-size: 14px; }
  .toggle-row .meta small { color: var(--muted); font-size: 12px; }
  .switch { position: relative; width: 48px; height: 26px; flex-shrink: 0; }
  .switch input { opacity: 0; width: 0; height: 0; }
  .slider { position: absolute; inset: 0; border-radius: 999px; cursor: pointer; background: rgba(255,255,255,.18); transition: .2s; }
  .slider::before { content: ""; position: absolute; width: 20px; height: 20px; border-radius: 50%; top: 3px; right: 3px; background: #fff; transition: .2s; }
  .switch input:checked + .slider { background: var(--emerald); }
  .switch input:checked + .slider::before { transform: translateX(-22px); }

  /* ── Chips, Swatches, Style & Banner Gallery ── */
  .chip-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 6px 0 12px; }
  .chip {
    display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px;
    border-radius: 999px; border: 1px solid rgba(255,255,255,.14);
    background: rgba(5, 11, 22, .62); color: var(--text); cursor: pointer;
    font-family: inherit; font-size: 12.5px; font-weight: 700; transition: all .14s;
  }
  .chip:hover { border-color: var(--gold); }
  .chip.active { border-color: var(--gold); background: rgba(229, 191, 82, .2); color: var(--gold-hi); }
  .swatch {
    display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px;
    border-radius: 999px; border: 1px solid rgba(255,255,255,.14); background: rgba(5,11,22,.6);
    color: var(--text); cursor: pointer; font-family: inherit; font-size: 12px; font-weight: 700;
  }
  .swatch i { width: 14px; height: 14px; border-radius: 50%; display: inline-block; border: 1px solid rgba(255,255,255,.4); }
  .swatch.active { border-color: var(--gold-hi); background: rgba(229, 191, 82, .18); }

  .banner-gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 8px 0 14px; }
  .bg-tile {
    position: relative; border-radius: 12px; overflow: hidden; cursor: pointer;
    border: 2px solid rgba(255,255,255,.1); background: #0a1426; height: 74px;
    display: flex; align-items: flex-end; justify-content: center; padding: 6px;
    transition: all .15s; color: #fff; font-family: inherit; font-size: 11.5px; font-weight: 800;
  }
  .bg-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .78; }
  .bg-tile span { position: relative; z-index: 1; text-shadow: 0 2px 8px rgba(0,0,0,.95); }
  .bg-tile.active { border-color: var(--gold-hi); box-shadow: 0 0 18px rgba(229,191,82,.35); }
  .bg-tile.active img { opacity: 1; }

  .country-btn {
    width: 100%; display: flex; align-items: center; justify-content: space-between;
    padding: 11px 14px; border-radius: 12px; background: var(--input);
    border: 1px solid rgba(255,255,255,.16); color: var(--text); font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer;
  }
  .country-btn:hover { border-color: var(--gold); }
  .country-pop { display: none; margin-top: 8px; background: rgba(7, 14, 28, .96); border: 1px solid var(--line); border-radius: 14px; padding: 10px; }
  .country-pop.open { display: block; }
  .country-list { max-height: 240px; overflow-y: auto; margin-top: 8px; display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 6px; }
  .country-opt {
    display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 10px;
    border: 1px solid transparent; background: rgba(255,255,255,.04); color: var(--text); font-family: inherit; font-size: 13px; cursor: pointer; text-align: right;
  }
  .country-opt:hover { background: rgba(229,191,82,.14); border-color: rgba(229,191,82,.35); }
  .country-opt.selected { background: rgba(52,211,153,.2); border-color: var(--emerald); }

  /* ── Countdown & Timings ── */
  .countdown-card {
    background: linear-gradient(135deg, rgba(229, 191, 82, .16), rgba(9, 18, 36, .78));
    border: 1px solid rgba(248, 226, 154, .4); border-radius: 20px; padding: 22px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    margin-bottom: 18px; backdrop-filter: blur(20px);
  }
  .countdown-clock { font-family: 'Inter', monospace; font-size: 36px; font-weight: 800; color: var(--gold-hi); direction: ltr; letter-spacing: 1px; }
  .timings-bar { display: grid; grid-template-columns: repeat(6, 1fr); gap: 9px; }
  .tbox {
    background: rgba(5, 11, 22, .65); border: 1px solid var(--line-soft);
    border-radius: 14px; padding: 13px 6px; text-align: center;
  }
  .tbox.next { border-color: var(--gold-hi); background: rgba(229, 191, 82, .14); box-shadow: 0 0 18px rgba(229,191,82,.14); }
  .tbox .name { font-size: 12px; color: var(--muted); font-weight: 700; }
  .tbox .val { font-family: 'Inter', monospace; font-size: 16px; font-weight: 800; color: var(--gold-hi); margin-top: 4px; }
  .offset-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .offset-cell { text-align: center; background: rgba(5,11,22,.6); border: 1px solid var(--line-soft); border-radius: 12px; padding: 10px 7px; }
  .offset-cell span { display: block; font-size: 12px; color: var(--muted); font-weight: 700; margin-bottom: 6px; }
  .offset-cell input { text-align: center; padding: 6px; font-weight: 800; }

  /* ── Authentic Discord Preview ── */
  .dc-box {
    background: var(--dc-bg); border-radius: 16px; padding: 18px;
    border: 1px solid rgba(255,255,255,.1);
    box-shadow: 0 18px 46px rgba(0,0,0,.45);
  }
  .dc-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .dc-avatar { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; background: #162a4b; flex-shrink: 0; }
  .dc-name { font-weight: 800; font-size: 15px; color: #fff; }
  .dc-app { background: #5865f2; color: #fff; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 4px; margin-right: 6px; }
  .dc-time { font-size: 11px; color: #949ba4; margin-right: 8px; }
  .dc-mention { color: #c9cdfb; background: rgba(88,101,242,.3); padding: 1px 6px; border-radius: 4px; font-size: 13px; display: inline-block; margin-bottom: 8px; }
  .dc-embed { background: var(--dc-card); border-right: 4px solid var(--gold); border-radius: 8px; padding: 15px 16px; }
  .dc-author { font-size: 12.5px; font-weight: 700; color: #f2f3f5; margin-bottom: 6px; }
  .dc-top { display: flex; justify-content: space-between; gap: 14px; align-items: flex-start; }
  .dc-title { font-weight: 900; font-size: 15.5px; color: #fff; margin-bottom: 7px; line-height: 1.45; }
  .dc-desc { font-size: 13px; color: var(--dc-text); margin-bottom: 10px; white-space: pre-wrap; line-height: 1.65; border-right: 2px solid rgba(255,255,255,.22); padding-right: 10px; }
  .dc-fields { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 6px; }
  .dc-fn { font-size: 12px; font-weight: 800; color: #f2f3f5; }
  .dc-fv { font-size: 15px; font-weight: 800; color: var(--dc-text); font-family: 'Inter', 'Cairo', sans-serif; }
  .dc-fv small { display: block; font-size: 11.5px; font-weight: 600; color: #949ba4; }
  .dc-thumb { width: 74px; height: 74px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
  .dc-img { width: 100%; max-height: 215px; object-fit: cover; border-radius: 8px; margin-top: 12px; display: block; }
  .dc-footer { font-size: 11.5px; color: #949ba4; margin-top: 10px; }
  .dc-btn-row { margin-top: 10px; }
  .dc-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 4px; background: #4e5058; color: #fff; font-size: 12.5px; font-weight: 700; }

  /* ── Bot Profile Card Preview ── */
  .pc { background: #111214; border-radius: 18px; overflow: hidden; border: 1px solid rgba(255,255,255,.12); }
  .pc-banner { height: 132px; background: linear-gradient(120deg, #0d1d3a, #1d3557); }
  .pc-banner img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .pc-body { padding: 0 18px 20px; }
  .pc-avatar { width: 82px; height: 82px; border-radius: 50%; object-fit: cover; border: 5px solid #111214; margin-top: -41px; display: block; background: #0c172b; }
  .pc-name { font-size: 19px; font-weight: 900; color: #fff; margin-top: 8px; }
  .pc-bio { font-size: 13px; color: #c4c8cf; margin-top: 6px; line-height: 1.65; white-space: pre-wrap; }

  .copy-row {
    display: flex; gap: 8px; align-items: center;
    background: var(--input); border: 1px solid rgba(255,255,255,.12);
    border-radius: 12px; padding: 6px 8px 6px 12px; margin-bottom: 10px;
  }
  .copy-row code { flex: 1; font-size: 12.5px; color: var(--gold-hi); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; text-align: left; }
  .cmd-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  .cmd-table td { padding: 9px 8px; border-bottom: 1px solid rgba(255,255,255,.07); }
  .cmd-table tr:last-child td { border-bottom: 0; }
  code.inline { background: rgba(0,0,0,.45); padding: 2px 7px; border-radius: 6px; color: var(--gold-hi); font-size: 12px; }

  .sticky-actions {
    position: sticky; bottom: 14px; z-index: 50; margin-top: 22px;
    background: rgba(7, 15, 30, .92); border: 1px solid rgba(248, 226, 154, .45);
    border-radius: 999px; padding: 10px 18px; backdrop-filter: blur(20px);
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    box-shadow: 0 16px 42px rgba(0,0,0,.55);
  }
  .dirty-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--emerald); display: inline-block; }
  .dirty-dot.unsaved { background: var(--gold-hi); box-shadow: 0 0 10px var(--gold); }

  .toast {
    position: fixed; top: 22px; left: 50%; transform: translateX(-50%);
    padding: 12px 24px; border-radius: 999px; font-weight: 800; font-size: 13.5px; z-index: 999;
    box-shadow: 0 14px 36px rgba(0,0,0,.55); display: none;
  }
  .toast.ok { background: #0f5139; color: #eafff5; border: 1px solid var(--emerald); }
  .toast.err { background: #641919; color: #ffecec; border: 1px solid var(--danger); }

  footer.credit {
    margin-top: 24px; padding: 18px; text-align: center;
    border-top: 1px solid var(--line);
    color: var(--muted); font-size: 13px;
    background: rgba(5, 11, 22, .75); backdrop-filter: blur(12px);
    display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
  }
  footer.credit img { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; }
  footer.credit strong { color: var(--gold-hi); font-family: 'Inter', 'Cairo', sans-serif; font-weight: 800; }

  @media (max-width: 980px) {
    .demo-grid, .split, .grid-2 { grid-template-columns: 1fr; }
    .sticky-col { position: static; }
    .timings-bar { grid-template-columns: repeat(3, 1fr); }
    .stats-row { grid-template-columns: repeat(2, 1fr); }
    header.topbar { border-radius: 22px; }
    .tabs { border-radius: 18px; }
    .sticky-actions { border-radius: 20px; }
  }
  @media (max-width: 600px) {
    .row2, .banner-gallery { grid-template-columns: 1fr 1fr; }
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
      <div class="brand-txt">
        <strong>${APP_NAME}</strong>
        <small>✨ ${CREDIT_TEXT}</small>
      </div>
    </a>
    <div id="topActions" class="top-actions"></div>
  </header>
  <main id="app"></main>
</div>
<footer class="credit">
  <img src="/assets/logo.jpg" alt="">
  <span>${APP_NAME} — بوت مواقيت الصلاة والأذكار لكل العالم</span>
  <span>•</span>
  <strong>${CREDIT_TEXT}</strong>
</footer>
<script>
const CFG = ${bootConfig};
let ME = null;
let CSRF = '';
let countdownTimer = null;

const QUICK_DUAS = [
  'أَقِمِ الصَّلَاةَ لِذِكْرِي • حيَّ على الصلاة، حيَّ على الفلاح 🤲',
  'أَقِمِ الصَّلَاةَ لِدُلُوكِ الشَّمْسِ إِلَىٰ غَسَقِ اللَّيْلِ 📖',
  'اللهم تقبّل صلاتنا واغفر لنا وارحمنا يا أرحم الراحمين ✨',
  'حافظوا على الصلوات والصلاة الوسطى وقوموا لله قانتين 🌙',
];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
  }
  return node;
}

function toast(msg, isErr = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + (isErr ? 'err' : 'ok');
  t.style.display = 'block';
  clearTimeout(window.__tt);
  window.__tt = setTimeout(() => { t.style.display = 'none'; }, 3600);
}

async function copyText(text, label = 'تم النسخ!') {
  try { await navigator.clipboard.writeText(text); toast('✅ ' + label); }
  catch {
    const ta = el('textarea', { style: 'position:fixed;opacity:0;' });
    ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    toast('✅ ' + label);
  }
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

function findCountry(code) {
  return CFG.countries.find((c) => c.code === String(code || '').toUpperCase()) || null;
}

function cityAr(countryCode, cityEn) {
  const c = findCountry(countryCode);
  if (!c) return cityEn || '';
  const hit = c.cities.find((x) => x.en.toLowerCase() === String(cityEn || '').toLowerCase());
  return hit ? hit.ar : cityEn;
}

function footerCredit(custom, fallback) {
  const base = String(custom || '').trim() || fallback;
  return base.toLowerCase().includes('mste') ? base : (base + ' • ' + CFG.credit);
}

function bannerUrlForMode(mode, prayerKey, customUrl) {
  if (mode === 'none') return '';
  if (mode === 'custom') return customUrl || '';
  if (mode === 'twilight') return CFG.bannerTwilight;
  if (mode === 'dawn') return CFG.bannerDawn;
  if (mode === 'day') return CFG.bannerDay;
  if (prayerKey === 'Fajr') return CFG.bannerDawn;
  if (prayerKey === 'Dhuhr' || prayerKey === 'Asr') return CFG.bannerDay;
  return CFG.bannerTwilight;
}

function makeCopyRow(url, label) {
  return el('div', { class: 'copy-row' }, [
    el('code', { text: url }),
    el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📋 نسخ', onclick: () => copyText(url, label) }),
  ]);
}

function makeToggle(label, hint, checked, onChange) {
  const input = el('input', { type: 'checkbox' });
  input.checked = Boolean(checked);
  input.addEventListener('change', () => onChange(input.checked));
  return el('div', { class: 'toggle-row' }, [
    el('div', { class: 'meta' }, [el('strong', { text: label }), hint ? el('small', { text: hint }) : null]),
    el('label', { class: 'switch' }, [input, el('span', { class: 'slider' })]),
  ]);
}

function renderTopActions() {
  const box = document.getElementById('topActions');
  box.innerHTML = '';
  box.appendChild(el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '🔗 مشاركة الموقع', onclick: () => copyText(CFG.baseUrl, 'تم نسخ رابط الموقع!') }));
  if (CFG.inviteUrl) {
    box.appendChild(el('a', { class: 'btn btn-primary btn-sm', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ أضف البوت' }));
  }
  if (ME) {
    box.appendChild(el('div', { class: 'user-chip' }, [
      ME.avatarUrl ? el('img', { class: 'avatar', src: ME.avatarUrl, alt: '' }) : null,
      el('span', { text: ME.username }),
      ME.isBotOwner ? el('span', { class: 'owner-pill', text: '👑 مالك البوت' }) : null,
    ]));
    box.appendChild(el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: 'خروج', onclick: async () => { await api('/logout', { method: 'POST' }).catch(() => {}); location.href = '/'; } }));
  } else if (CFG.configured) {
    box.appendChild(el('a', { class: 'btn btn-gold btn-sm', href: '/login', text: '🔐 دخول بـ Discord' }));
  }
}

/* ── Public Landing Page ── */
function renderLanding() {
  const app = document.getElementById('app');
  app.innerHTML = '';

  const actions = [];
  if (CFG.configured) actions.push(el('a', { class: 'btn btn-gold', href: '/login', text: '🔐 تسجيل الدخول والتحكم' }));
  if (CFG.inviteUrl) actions.push(el('a', { class: 'btn btn-primary', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ إضافة البوت لسيرفرك' }));
  actions.push(el('button', { type: 'button', class: 'btn btn-glass', text: '📋 نسخ رابط اللوحة', onclick: () => copyText(CFG.baseUrl, 'تم نسخ الرابط!') }));

  app.appendChild(el('section', { class: 'hero' }, [
    el('img', { class: 'hero-logo', src: CFG.logoUrl, alt: CFG.appName }),
    el('div', { class: 'badge', text: '✨ ' + CFG.appName + ' • ' + CFG.credit }),
    el('h1', {}, ['بوت مواقيت الصلاة ', el('span', { text: 'الأفخم على Discord' })]),
    el('p', { text: 'أكثر من ' + CFG.countries.length + ' دولة حول العالم بجميع الإمارات والمناطق والمدن، يتجدد توقيتها تلقائياً كل يوم، مع 4 تصاميم Embed احترافية، خلفيات مساجد تتبدل مع وقت كل صلاة، ولوحة تحكم داخل دسكورد عبر /panel.' }),
    el('div', { class: 'hero-actions' }, actions),
  ]));

  app.appendChild(el('div', { class: 'stats-row' }, [
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: String(CFG.guildCount || 0) }), el('div', { class: 'lbl', text: 'سيرفر يثق بالبوت' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: CFG.countries.length + '+' }), el('div', { class: 'lbl', text: 'دولة حول العالم' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: String(CFG.methods.length) }), el('div', { class: 'lbl', text: 'طريقة حساب معتمدة' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: '24/7' }), el('div', { class: 'lbl', text: 'تجديد يومي تلقائي' })]),
  ]));

  // Interactive preview right on the home screen
  let demoStyle = 'luxury';
  let demoPrayerIdx = 0;
  let demoBanner = 'auto';
  let demoColor = '#e5bf52';
  const demoTimes = { Fajr: '05:32', Dhuhr: '12:24', Asr: '15:28', Maghrib: '17:48', Isha: '19:08' };
  const dcEmbed = el('div', { class: 'dc-embed' });

  function drawDemo() {
    const p = CFG.prayers[demoPrayerIdx];
    const n = CFG.prayers[(demoPrayerIdx + 1) % CFG.prayers.length];
    dcEmbed.innerHTML = '';
    dcEmbed.style.borderRightColor = demoColor;
    const ban = demoStyle !== 'minimal' ? bannerUrlForMode(demoBanner, p.key, '') : '';
    dcEmbed.appendChild(el('div', { class: 'dc-author', text: '🕌 نداء الصلاة • 🇦🇪 دبي، الإمارات' }));
    dcEmbed.appendChild(el('div', { class: 'dc-top' }, [
      el('div', { style: 'flex:1;' }, [
        el('div', { class: 'dc-title', text: '✦  حـان الآن موعد صلاة ' + p.ar + ' ' + p.emoji + '  ✦' }),
        el('div', { class: 'dc-desc', text: demoStyle === 'detailed'
          ? '🔔 ' + p.emoji + ' ' + p.ar + ' — ' + demoTimes[p.key] + ' (الآن)\\n✅ 🌅 الفجر — 05:32 • 🌤️ الشروق — 07:03\\n⬜ 🌙 العشاء — 19:08'
          : QUICK_DUAS[0] }),
        demoStyle !== 'detailed' ? el('div', { class: 'dc-fields' }, [
          el('div', {}, [el('div', { class: 'dc-fn', text: p.emoji + ' الآن • ' + p.ar }), el('div', { class: 'dc-fv', text: demoTimes[p.key] })]),
          el('div', {}, [el('div', { class: 'dc-fn', text: n.emoji + ' القادمة • ' + n.ar }), el('div', { class: 'dc-fv' }, [demoTimes[n.key], el('small', { text: 'بعد 3 ساعات' })])]),
        ]) : null,
      ]),
      el('img', { class: 'dc-thumb', src: CFG.logoUrl, alt: '' }),
    ]));
    if (ban) dcEmbed.appendChild(el('img', { class: 'dc-img', src: ban, alt: '' }));
    dcEmbed.appendChild(el('div', { class: 'dc-footer', text: '🇦🇪 دبي، الإمارات • ' + CFG.credit }));
  }

  const styleRow = el('div', { class: 'chip-row' });
  [['luxury', '✨ فاخر'], ['detailed', '📅 مفصّل'], ['minimal', '💎 مختصر']].forEach(([v, lbl]) => {
    const b = el('button', { type: 'button', class: 'chip' + (v === demoStyle ? ' active' : ''), text: lbl });
    b.addEventListener('click', () => { demoStyle = v; styleRow.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); drawDemo(); });
    styleRow.appendChild(b);
  });
  const prayerRow = el('div', { class: 'chip-row' });
  CFG.prayers.forEach((p, idx) => {
    const b = el('button', { type: 'button', class: 'chip' + (idx === 0 ? ' active' : ''), text: p.emoji + ' ' + p.ar });
    b.addEventListener('click', () => { demoPrayerIdx = idx; prayerRow.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); drawDemo(); });
    prayerRow.appendChild(b);
  });
  const swatchRow = el('div', { class: 'chip-row' });
  CFG.presets.forEach((pr, idx) => {
    const b = el('button', { type: 'button', class: 'swatch' + (idx === 1 ? ' active' : '') }, [el('i', { style: 'background:' + pr.color }), pr.name]);
    b.addEventListener('click', () => { demoColor = pr.color; swatchRow.querySelectorAll('.swatch').forEach((x) => x.classList.remove('active')); b.classList.add('active'); drawDemo(); });
    swatchRow.appendChild(b);
  });
  drawDemo();

  app.appendChild(el('section', { class: 'demo-grid' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🎨 شاهد شكل الإيمبد الجديد' }),
      el('small', { style: 'color:var(--muted);font-weight:700;', text: 'تصميم الإيمبد' }), styleRow,
      el('small', { style: 'color:var(--muted);font-weight:700;', text: 'وقت الصلاة (تتبدل خلفية المسجد تلقائياً!)' }), prayerRow,
      el('small', { style: 'color:var(--muted);font-weight:700;', text: 'اللون' }), swatchRow,
      el('div', { style: 'margin-top:12px;' }, [
        el('small', { style: 'color:var(--muted);font-weight:700;display:block;margin-bottom:6px;', text: 'رابط الموقع في البوت والمشاركة:' }),
        makeCopyRow(CFG.baseUrl, 'تم نسخ رابط الموقع!'),
      ]),
    ]),
    el('div', { class: 'dc-box' }, [
      el('div', { class: 'dc-head' }, [
        el('img', { class: 'dc-avatar', src: CFG.logoUrl, alt: '' }),
        el('div', {}, [el('span', { class: 'dc-name', text: CFG.botName }), el('span', { class: 'dc-app', text: 'APP' }), el('span', { class: 'dc-time', text: 'اليوم' })]),
      ]),
      el('div', { class: 'dc-mention', text: '@everyone' }),
      dcEmbed,
      el('div', { class: 'dc-btn-row' }, [el('span', { class: 'dc-btn', text: '⚙️ لوحة التحكم' })]),
    ]),
  ]));

  app.appendChild(el('section', { class: 'feature-grid' }, [
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🌍' }), el('strong', { text: '220+ دولة بجميع مناطقها' }), el('small', { text: 'الإمارات (أبوظبي، دبي، الشارقة، عجمان، أم القيوين، رأس الخيمة، الفجيرة، العين...)، السعودية (مكة، المدينة، الرياض...)، قطر، وكل العالم.' })]),
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🎛️' }), el('strong', { text: 'تحكم كامل من دسكورد (/panel)' }), el('small', { text: 'أزرار وقوائم تفاعلية داخل دسكورد + البحث التلقائي في /setup بدون الحاجة لفتح المتصفح.' })]),
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🌅' }), el('strong', { text: 'خلفيات مساجد متغيرة' }), el('small', { text: 'صورة فجر ذهبية للفجر، صحن المسجد النهاري للظهر والعصر، ومسجد الغسق الليلي للمغرب والعشاء تلقائياً.' })]),
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🧭' }), el('strong', { text: 'إضافات إسلامية متكاملة' }), el('small', { text: 'الجدول اليومي التلقائي، سورة الكهف الجمعة، /qibla لاتجاه القبلة، /hijri، /dua، وأذكار الصباح والمساء.' })]),
  ]));
}

/* ── Server List (+ STRICT BOT OWNER ALL-SERVERS PANEL) ── */
function renderGuildList() {
  const app = document.getElementById('app');
  app.innerHTML = '';

  // 1) ONLY visible to Bot Owner!
  if (ME.isBotOwner && Array.isArray(ME.ownerServers)) {
    const ownerSearch = el('input', { type: 'search', style: 'max-width:280px;', placeholder: '🔍 ابحث بالاسم أو الآيدي أو المالك...' });
    let ownerFilter = 'all';
    const ownerGrid = el('div', { class: 'guild-grid' });

    function drawOwner() {
      const q = ownerSearch.value.trim().toLowerCase();
      const list = ME.ownerServers.filter((g) => {
        if (ownerFilter === 'configured' && !g.configured) return false;
        if (ownerFilter === 'unconfigured' && g.configured) return false;
        if (!q) return true;
        return (
          g.name.toLowerCase().includes(q) ||
          g.id.includes(q) ||
          (g.ownerId || '').includes(q) ||
          (g.ownerName || '').toLowerCase().includes(q) ||
          (g.city || '').toLowerCase().includes(q)
        );
      });
      ownerGrid.innerHTML = '';
      if (!list.length) {
        ownerGrid.appendChild(el('div', { class: 'card', style: 'grid-column:1/-1;text-align:center;color:var(--muted);', text: 'لا توجد سيرفرات مطابقة.' }));
        return;
      }
      for (const g of list) {
        const c = findCountry(g.country);
        const iconNode = g.iconUrl
          ? el('img', { class: 'guild-icon', src: g.iconUrl, alt: '' })
          : el('div', { class: 'guild-icon', text: (g.name || '?').slice(0, 2) });
        ownerGrid.appendChild(el('div', { class: 'card guild-card' }, [
          el('div', { class: 'guild-head' }, [
            iconNode,
            el('div', { style: 'min-width:0;flex:1;' }, [
              el('div', { class: 'guild-name', text: g.name }),
              el('span', { class: 'pill ' + (g.configured ? 'pill-ok' : 'pill-off'), text: g.configured ? '● مفعّل' : '○ بدون قناة' }),
            ]),
          ]),
          el('div', { class: 'meta-list' }, [
            el('div', {}, ['🆔 آيدي السيرفر: ', el('b', { class: 'mono', text: g.id })]),
            el('div', {}, ['👑 المالك: ', el('b', { text: g.ownerName || '—' }), ' ', g.ownerId ? el('span', { class: 'mono', style: 'font-size:11px;', text: '(' + g.ownerId + ')' }) : null]),
            el('div', {}, ['👥 الأعضاء: ', el('b', { text: g.memberCount != null ? String(g.memberCount) : '—' }), '  •  📍 ', el('b', { text: (c ? c.flag + ' ' : '') + cityAr(g.country, g.city) })]),
            el('div', {}, ['📢 القناة: ', el('b', { text: g.channelName ? '#' + g.channelName : 'غير محددة' }), '  •  🎨 ', el('b', { text: g.embedStyle })]),
          ]),
          el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
            el('a', { class: 'btn btn-gold btn-sm', style: 'flex:1;', href: '/server/' + g.id, text: '⚙️ تحكم كامل' }),
            el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📋 ID', onclick: () => copyText(g.id, 'تم نسخ آيدي السيرفر!') }),
            el('button', {
              type: 'button', class: 'btn btn-danger btn-sm', text: '🚪 إخراج',
              onclick: async () => {
                if (!confirm('هل أنت متأكد من إخراج البوت من سيرفر "' + g.name + '"؟')) return;
                try {
                  await api('/api/guilds/' + g.id + '/leave', { method: 'POST' });
                  ME.ownerServers = ME.ownerServers.filter((x) => x.id !== g.id);
                  toast('✅ تم إخراج البوت من ' + g.name);
                  drawOwner();
                } catch (err) { toast('❌ ' + err.message, true); }
              },
            }),
          ]),
        ]));
      }
    }

    const filterRow = el('div', { class: 'chip-row', style: 'margin:0;' });
    [['all', 'الكل (' + ME.ownerServers.length + ')'], ['configured', 'مفعّل'], ['unconfigured', 'بدون قناة']].forEach(([f, lbl]) => {
      const b = el('button', { type: 'button', class: 'chip' + (f === 'all' ? ' active' : ''), text: lbl });
      b.addEventListener('click', () => { ownerFilter = f; filterRow.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); drawOwner(); });
      filterRow.appendChild(b);
    });
    ownerSearch.addEventListener('input', drawOwner);
    drawOwner();

    app.appendChild(el('div', { class: 'owner-banner' }, [
      el('div', {}, [
        el('h2', { text: '👑 لوحة مالك البوت الحصرية — جميع السيرفرات' }),
        el('small', { text: 'تظهر هذه القائمة لك وحدك فقط كمطور ومالك للبوت (' + ME.ownerServers.length + ' سيرفر). ترى فيها مالك كل سيرفر وآيديه وتتحكم بكل شيء.' }),
      ]),
      el('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;' }, [filterRow, ownerSearch]),
    ]));
    app.appendChild(ownerGrid);
    return;
  }

  // 2) Regular Admins view (only their own admin servers)
  const search = el('input', { type: 'search', style: 'max-width:280px;', placeholder: '🔍 ابحث باسم السيرفر...' });
  const grid = el('div', { class: 'guild-grid' });
  function draw() {
    const q = search.value.trim().toLowerCase();
    const list = ME.guilds.filter((g) => !q || g.name.toLowerCase().includes(q));
    grid.innerHTML = '';
    if (!list.length) {
      grid.appendChild(el('div', { class: 'card', style: 'grid-column:1/-1;text-align:center;color:var(--muted);', text: 'لا توجد سيرفرات تملك فيها صلاحية Administrator أو Manage Server.' }));
      return;
    }
    for (const g of list) {
      const iconNode = g.iconUrl
        ? el('img', { class: 'guild-icon', src: g.iconUrl, alt: '' })
        : el('div', { class: 'guild-icon', text: (g.name || '?').slice(0, 2) });
      grid.appendChild(el('div', { class: 'card guild-card' }, [
        el('div', { class: 'guild-head' }, [
          iconNode,
          el('div', {}, [
            el('div', { class: 'guild-name', text: g.name }),
            el('span', { class: 'pill ' + (g.botPresent ? 'pill-ok' : 'pill-off'), text: g.botPresent ? '● البوت موجود' : '○ غير مضاف' }),
          ]),
        ]),
        g.botPresent
          ? el('a', { class: 'btn btn-primary', href: '/server/' + g.id, text: '⚙️ تحكم كامل بالسيرفر' })
          : el('a', { class: 'btn btn-glass', href: g.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ أضف البوت أولاً' }),
      ]));
    }
  }
  search.addEventListener('input', draw);
  draw();
  app.appendChild(el('div', { class: 'section-head' }, [
    el('div', {}, [el('h2', { text: 'اختر السيرفر الذي تريد إدارته' }), el('small', { style: 'color:var(--muted);', text: 'تظهر فقط السيرفرات التي تملك فيها صلاحية Administrator أو Manage Server' })]),
    search,
  ]));
  app.appendChild(grid);
}

/* ── Countdown Helpers ── */
function computeNextCountdown(timings) {
  if (!timings) return null;
  const now = new Date();
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  for (const p of CFG.prayers) {
    const t = timings[p.key];
    if (!t) continue;
    const [h, m] = t.split(':').map(Number);
    const sec = h * 3600 + m * 60;
    if (sec > nowSec) return { prayer: p, diff: sec - nowSec, time: t };
  }
  const f = CFG.prayers[0];
  const [h, m] = (timings[f.key] || '05:00').split(':').map(Number);
  return { prayer: f, diff: (24 * 3600 - nowSec) + h * 3600 + m * 60, time: timings[f.key] || '05:00' };
}
function fmtHMS(total) {
  const s = Math.max(0, Math.floor(total));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, '0')).join(':');
}

/* ── Full Server Studio Editor ── */
async function renderGuildEditor(guildId) {
  clearInterval(countdownTimer);
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(el('div', { class: 'card', style: 'text-align:center;padding:48px;', text: '⏳ جاري تحميل إعدادات السيرفر ومواقيت اليوم...' }));

  let data;
  try { data = await api('/api/guilds/' + encodeURIComponent(guildId)); }
  catch (err) {
    app.innerHTML = '';
    app.appendChild(el('div', { class: 'card' }, [
      el('p', { style: 'color:#fecaca;', text: '❌ ' + err.message }),
      el('a', { class: 'btn btn-glass', href: '/', text: '← العودة' }),
    ]));
    return;
  }

  const s = {
    ...CFG.defaults,
    ...data.settings,
    prayers: Array.isArray(data.settings.prayers) ? [...data.settings.prayers] : [...CFG.defaults.prayers],
    offsets: { ...CFG.defaults.offsets, ...(data.settings.offsets || {}) },
  };
  let savedSnap = JSON.stringify(s);
  let liveTimings = data.timings || null;
  let liveSunrise = data.sunrise || null;
  let liveHijri = data.hijri || null;
  let liveQibla = data.qibla || null;
  let liveTz = data.timezone || '';
  let previewKey = 'Fajr';

  const dirtyDot = el('span', { class: 'dirty-dot' });
  const dirtyLabel = el('span', { style: 'font-size:13px;font-weight:700;color:var(--muted);', text: 'كل التغييرات محفوظة • ' + CFG.credit });
  function markDirty() {
    const dirty = JSON.stringify(s) !== savedSnap;
    dirtyDot.className = 'dirty-dot' + (dirty ? ' unsaved' : '');
    dirtyLabel.textContent = dirty ? 'تغييرات غير محفوظة — اضغط حفظ (Ctrl+S)' : ('كل التغييرات محفوظة • ' + CFG.credit);
  }

  const serverEditUrl = CFG.baseUrl + '/server/' + guildId;
  app.innerHTML = '';
  app.appendChild(el('div', { class: 'editor-hero' }, [
    el('img', { class: 'editor-hero-bg', src: data.guild.bannerUrl || CFG.bannerTwilight, alt: '' }),
    el('div', { class: 'editor-hero-scrim' }),
    el('div', { class: 'editor-id' }, [
      data.guild.iconUrl
        ? el('img', { class: 'guild-icon', style: 'width:66px;height:66px;', src: data.guild.iconUrl, alt: '' })
        : el('div', { class: 'guild-icon', style: 'width:66px;height:66px;', text: (data.guild.name || '?').slice(0, 2) }),
      el('div', {}, [
        el('h2', { text: data.guild.name }),
        el('div', { class: 'editor-meta' }, [
          el('span', { class: 'pill pill-ok', text: s.channelId ? '● التنبيهات مفعّلة' : '○ اختر قناة' }),
          liveTz ? el('span', { class: 'pill pill-off', text: '🕒 ' + liveTz }) : null,
          data.isBotOwner ? el('span', { class: 'owner-pill', text: '👑 ID: ' + data.guild.id + (data.guild.ownerName ? ' • ' + data.guild.ownerName : '') }) : null,
        ]),
      ]),
    ]),
    el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📋 رابط السيرفر', onclick: () => copyText(serverEditUrl, 'تم نسخ رابط تعديل السيرفر!') }),
      el('a', { class: 'btn btn-glass btn-sm', href: '/', text: '← السيرفرات' }),
    ]),
  ]));

  const TAB_DEFS = [
    ['overview', '📊 نظرة عامة'],
    ['location', '🌍 الدول والمناطق'],
    ['schedule', '⏰ التنبيهات والأذكار'],
    ['embed',    '🎨 مصمم الـ Embed'],
    ['profile',  '🤖 شكل البوت'],
    ['links',    '⌨️ الأوامر والروابط'],
  ];
  const tabsBar = el('nav', { class: 'tabs' });
  const panes = {};
  TAB_DEFS.forEach(([id, lbl], i) => {
    const pane = el('section', { class: 'tab-pane' + (i === 0 ? ' active' : '') });
    panes[id] = pane;
    const btn = el('button', { type: 'button', class: 'tab-btn' + (i === 0 ? ' active' : ''), text: lbl });
    btn.addEventListener('click', () => {
      tabsBar.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
      Object.values(panes).forEach((x) => x.classList.remove('active'));
      btn.classList.add('active'); pane.classList.add('active');
    });
    tabsBar.appendChild(btn);
  });
  app.appendChild(tabsBar);
  Object.values(panes).forEach((p) => app.appendChild(p));

  // Shared preview nodes
  const dcAvatarImg = el('img', { class: 'dc-avatar', alt: '' });
  const dcBotName = el('span', { class: 'dc-name' });
  const dcMention = el('div', { class: 'dc-mention' });
  const dcEmbed = el('div', { class: 'dc-embed' });
  const dcBtnRow = el('div', { class: 'dc-btn-row' }, [el('span', { class: 'dc-btn', text: '⚙️ لوحة التحكم' })]);
  const pcBannerImg = el('img', { alt: '', style: 'display:none;' });
  const pcAvatarImg = el('img', { class: 'pc-avatar', alt: '' });
  const pcName = el('div', { class: 'pc-name' });
  const pcBio = el('div', { class: 'pc-bio' });

  function previewAvatar() {
    if (s.avatarMode === 'custom') return s.customAvatarUrl || CFG.logoUrl;
    if (s.avatarMode === 'logo') return CFG.logoUrl;
    if (s.avatarMode === 'server') return data.guild.iconUrl || CFG.logoUrl;
    return CFG.logoUrl;
  }
  function previewBanner() {
    if (s.bannerMode === 'custom') return s.customBannerUrl || '';
    if (s.bannerMode === 'logo') return CFG.bannerTwilight;
    if (s.bannerMode === 'server') return data.guild.bannerUrl || '';
    return '';
  }

  function updatePreviews() {
    const isEn = s.lang === 'en';
    const cObj = findCountry(s.country);
    const cLabel = isEn ? s.city : cityAr(s.country, s.city);
    const loc = (cObj ? cObj.flag + ' ' : '') + cLabel + (cObj ? '، ' + (isEn ? cObj.en : cObj.ar) : '');
    const pIdx = Math.max(0, CFG.prayers.findIndex((x) => x.key === previewKey));
    const p = CFG.prayers[pIdx];
    const n = CFG.prayers[(pIdx + 1) % CFG.prayers.length];
    const pName = isEn ? p.en : p.ar;
    const nName = isEn ? n.en : n.ar;
    const vars = {
      prayer: pName, emoji: p.emoji, time: liveTimings?.[p.key] || '05:30',
      next: nName, nextTime: liveTimings?.[n.key] || '12:20', city: cLabel, country: s.country,
    };

    const av = previewAvatar();
    dcAvatarImg.src = av;
    pcAvatarImg.src = av;
    const bn = previewBanner();
    if (bn) { pcBannerImg.src = bn; pcBannerImg.style.display = 'block'; } else pcBannerImg.style.display = 'none';
    dcBotName.textContent = s.botNickname || CFG.botName;
    pcName.textContent = s.botNickname || CFG.botName;
    pcBio.textContent = s.botBio || ('بوت مواقيت الصلاة والأذكار • ' + CFG.credit);

    if (s.mention === 'everyone') { dcMention.textContent = '@everyone'; dcMention.style.display = 'inline-block'; }
    else if (s.mention === 'here') { dcMention.textContent = '@here'; dcMention.style.display = 'inline-block'; }
    else if (/^\\d{17,20}$/.test(s.mention)) {
      const r = data.roles.find((x) => x.id === s.mention);
      dcMention.textContent = '@' + (r ? r.name : 'role'); dcMention.style.display = 'inline-block';
    } else dcMention.style.display = 'none';

    dcEmbed.innerHTML = '';
    dcEmbed.style.borderRightColor = /^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#e5bf52';

    const style = s.embedStyle || 'luxury';
    const defTitle = isEn ? 'It is now time for {prayer} prayer {emoji}' : 'حـان الآن موعد صلاة {prayer} {emoji}';
    const title = applyTpl(s.adhanTitle || defTitle, vars);
    const author = applyTpl(s.embedAuthor || '', vars).trim() || (isEn ? CFG.appName + ' • ' + loc : '🕌 نداء الصلاة • ' + loc);
    const customMsg = applyTpl(s.customMessage || '', vars).trim();
    const thSrc = s.thumbnailMode === 'custom' ? s.thumbnailUrl : s.thumbnailMode === 'logo' ? CFG.logoUrl : s.thumbnailMode === 'server' ? data.guild.iconUrl : '';

    if (style !== 'minimal') dcEmbed.appendChild(el('div', { class: 'dc-author', text: author }));

    const left = el('div', { style: 'flex:1;min-width:0;' }, [
      el('div', { class: 'dc-title', text: style === 'luxury' ? ('✦  ' + title + '  ✦') : title }),
    ]);

    if (style === 'detailed') {
      const lines = CFG.prayers.map((pr) => {
        const tm = liveTimings?.[pr.key] || '--:--';
        return (pr.key === p.key ? '🔔 ' : '✅ ') + pr.emoji + ' ' + (isEn ? pr.en : pr.ar) + ' — ' + tm;
      }).join('\\n');
      left.appendChild(el('div', { class: 'dc-desc', text: (customMsg ? customMsg + '\\n\\n' : '') + lines }));
    } else if (style === 'minimal') {
      left.appendChild(el('div', { class: 'dc-desc', text: p.emoji + ' ' + pName + ': ' + vars.time + '  ┆  ' + n.emoji + ' ' + nName + ': ' + vars.nextTime }));
    } else {
      left.appendChild(el('div', { class: 'dc-desc', text: customMsg || QUICK_DUAS[0] }));
      const fields = el('div', { class: 'dc-fields' }, [
        el('div', {}, [el('div', { class: 'dc-fn', text: p.emoji + ' الآن • ' + pName }), el('div', { class: 'dc-fv', text: vars.time })]),
        el('div', {}, [el('div', { class: 'dc-fn', text: n.emoji + ' القادمة • ' + nName }), el('div', { class: 'dc-fv' }, [vars.nextTime, s.showCountdown !== false ? el('small', { text: 'عداد تنازلي حي' }) : null])]),
      ]);
      if (s.showSunrise && liveSunrise) fields.appendChild(el('div', {}, [el('div', { class: 'dc-fn', text: '🌤️ الشروق' }), el('div', { class: 'dc-fv', text: liveSunrise })]));
      if (s.showHijriDate && liveHijri) fields.appendChild(el('div', {}, [el('div', { class: 'dc-fn', text: '📅 التاريخ الهجري' }), el('div', { class: 'dc-fv', style: 'font-size:13px;', text: isEn ? liveHijri.formattedEn : liveHijri.formattedAr })]));
      left.appendChild(fields);
    }

    dcEmbed.appendChild(el('div', { class: 'dc-top' }, [
      left,
      thSrc ? el('img', { class: 'dc-thumb', src: thSrc, alt: '' }) : null,
    ]));

    if (style !== 'minimal') {
      const ban = bannerUrlForMode(s.embedBannerMode || 'auto', p.key, s.imageUrl);
      if (ban) dcEmbed.appendChild(el('img', { class: 'dc-img', src: ban, alt: '' }));
    }
    dcEmbed.appendChild(el('div', { class: 'dc-footer', text: footerCredit(s.embedFooter, loc) + (s.showTimestamp !== false ? ' • اليوم ' + vars.time : '') }));
    dcBtnRow.style.display = s.showDashboardButton ? 'block' : 'none';
    markDirty();
  }

  /* ── TAB 1: Overview ── */
  const nextLbl = el('div', { style: 'font-size:19px;font-weight:900;' });
  const nextSub = el('div', { style: 'font-size:13px;color:var(--muted);margin-top:3px;' });
  const clockEl = el('div', { class: 'countdown-clock', text: '--:--:--' });
  const ovTimings = el('div', { class: 'timings-bar' });
  const ovStats = el('div', { class: 'stats-row', style: 'margin-bottom:16px;' });
  const locPreviewBar = el('div', { class: 'timings-bar', style: 'margin-top:10px;' });
  const locPreviewMeta = el('div', { style: 'font-size:12.5px;color:var(--gold-hi);font-weight:700;margin-top:8px;' });

  function renderTimingsUI() {
    const nextInfo = computeNextCountdown(liveTimings);
    [ovTimings, locPreviewBar].forEach((bar) => {
      bar.innerHTML = '';
      if (!liveTimings) return;
      for (const p of CFG.prayers) {
        bar.appendChild(el('div', { class: 'tbox' + (nextInfo && nextInfo.prayer.key === p.key ? ' next' : '') }, [
          el('div', { class: 'name', text: p.emoji + ' ' + p.ar }),
          el('div', { class: 'val', text: liveTimings[p.key] || '--:--' }),
        ]));
      }
      bar.appendChild(el('div', { class: 'tbox' }, [el('div', { class: 'name', text: '🌤️ الشروق' }), el('div', { class: 'val', text: liveSunrise || '--:--' })]));
    });
    const cObj = findCountry(s.country);
    locPreviewMeta.textContent = (cObj ? cObj.flag + ' ' : '') + cityAr(s.country, s.city) +
      (liveTz ? ' • التوقيت: ' + liveTz : '') +
      (liveHijri ? ' • ' + liveHijri.formattedAr : '') +
      (liveQibla ? ' • القبلة: ' + liveQibla.degrees + '° (' + liveQibla.dirAr + ')' : '') +
      ' • يتجدد تلقائياً يومياً';

    ovStats.innerHTML = '';
    const chObj = data.channels.find((c) => c.id === s.channelId);
    ovStats.appendChild(el('div', { class: 'stat' }, [el('div', { class: 'num', style: 'font-size:18px;', text: chObj ? '#' + chObj.name : 'غير محددة' }), el('div', { class: 'lbl', text: 'قناة التنبيهات' })]));
    ovStats.appendChild(el('div', { class: 'stat' }, [el('div', { class: 'num', style: 'font-size:18px;', text: (cObj ? cObj.flag + ' ' : '') + cityAr(s.country, s.city) }), el('div', { class: 'lbl', text: 'الإمارة / المدينة' })]));
    ovStats.appendChild(el('div', { class: 'stat' }, [el('div', { class: 'num', style: 'font-size:18px;', text: liveQibla ? liveQibla.degrees + '° ' + liveQibla.dirAr : '—' }), el('div', { class: 'lbl', text: 'اتجاه القبلة 🧭' })]));
    ovStats.appendChild(el('div', { class: 'stat' }, [el('div', { class: 'num', style: 'font-size:18px;', text: s.prayers.length + '/5' }), el('div', { class: 'lbl', text: 'الصلوات المفعّلة' })]));
  }
  function tickClock() {
    const info = computeNextCountdown(liveTimings);
    if (!info) return;
    nextLbl.textContent = '⏭️ الصلاة القادمة: صلاة ' + info.prayer.ar + ' ' + info.prayer.emoji;
    nextSub.textContent = 'الأذان: ' + info.time + ' • ' + cityAr(s.country, s.city) + (liveHijri ? ' • ' + liveHijri.formattedAr : '');
    clockEl.textContent = fmtHMS(info.diff);
  }
  renderTimingsUI(); tickClock(); countdownTimer = setInterval(tickClock, 1000);

  async function sendQuick(type, okMsg) {
    try {
      await api('/api/guilds/' + encodeURIComponent(guildId) + '/action', { method: 'POST', body: JSON.stringify({ type }) });
      toast('✅ ' + okMsg);
    } catch (err) { toast('❌ ' + err.message, true); }
  }

  panes.overview.appendChild(el('div', { class: 'countdown-card' }, [el('div', {}, [nextLbl, nextSub]), clockEl]));
  panes.overview.appendChild(ovStats);
  panes.overview.appendChild(el('div', { class: 'card', style: 'margin-bottom:16px;' }, [
    el('h3', {}, ['🕌 مواقيت اليوم', el('span', { class: 'sub', text: 'يتجدد تلقائياً كل يوم عند منتصف الليل بتوقيت المنطقة' })]),
    ovTimings,
    el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;' }, [
      el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: '🔔 إرسال أذان تجريبي', onclick: () => sendQuick('adhan', 'تم إرسال الأذان التجريبي!') }),
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📅 إرسال جدول اليوم', onclick: () => sendQuick('schedule', 'تم إرسال جدول مواقيت اليوم!') }),
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📿 إرسال أذكار', onclick: () => sendQuick('adhkar', 'تم إرسال الأذكار!') }),
      el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '📖 تذكير الكهف', onclick: () => sendQuick('kahf', 'تم إرسال تذكير سورة الكهف!') }),
    ]),
  ]));

  /* ── TAB 2: Worldwide Countries, Emirates & Live Timing Preview ── */
  const chSelect = el('select');
  chSelect.appendChild(el('option', { value: '', text: '— بدون قناة (إيقاف التنبيهات) —' }));
  data.channels.forEach((ch) => { const o = el('option', { value: ch.id, text: '# ' + ch.name }); if (ch.id === s.channelId) o.selected = true; chSelect.appendChild(o); });
  chSelect.addEventListener('change', () => { s.channelId = chSelect.value; renderTimingsUI(); markDirty(); });

  const mentionSelect = el('select');
  [['none', 'بدون منشن'], ['everyone', '@everyone'], ['here', '@here']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.mention) o.selected = true; mentionSelect.appendChild(o); });
  data.roles.forEach((r) => { const o = el('option', { value: r.id, text: '@' + r.name }); if (r.id === s.mention) o.selected = true; mentionSelect.appendChild(o); });
  mentionSelect.addEventListener('change', () => { s.mention = mentionSelect.value; updatePreviews(); });

  const langSelect = el('select');
  [['ar', 'العربية (Arabic)'], ['en', 'English']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.lang) o.selected = true; langSelect.appendChild(o); });
  langSelect.addEventListener('change', () => { s.lang = langSelect.value; renderTimingsUI(); updatePreviews(); });

  const schoolSelect = el('select');
  [['0', 'قياسي (شافعي / مالكي / حنبلي)'], ['1', 'حنفي (Hanafi)']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === String(s.school || '0')) o.selected = true; schoolSelect.appendChild(o); });
  const methodSelect = el('select');
  CFG.methods.forEach((m) => { const o = el('option', { value: m.id, text: m.label }); if (m.id === String(s.method)) o.selected = true; methodSelect.appendChild(o); });

  const cityInput = el('input', { type: 'text', value: s.city, placeholder: 'مثال: Fujairah, Dubai, Makkah...' });
  let previewReqId = 0;
  async function liveFetchTimings() {
    const rid = ++previewReqId;
    locPreviewMeta.textContent = '⏳ جاري جلب التوقيت الفعلي لـ ' + cityAr(s.country, s.city) + '...';
    try {
      const qs = new URLSearchParams({ country: s.country, city: s.city, method: s.method, school: s.school || '0' });
      const res = await fetch('/api/preview-timings?' + qs.toString());
      if (!res.ok || rid !== previewReqId) return;
      const d = await res.json();
      if (rid !== previewReqId) return;
      liveTimings = d.timings; liveSunrise = d.sunrise; liveHijri = d.hijri; liveQibla = d.qibla; liveTz = d.timezone;
      renderTimingsUI(); tickClock(); updatePreviews();
    } catch { locPreviewMeta.textContent = '⚠️ تأكد من اسم المدينة بالإنجليزية عند الحفظ.'; }
  }
  schoolSelect.addEventListener('change', () => { s.school = schoolSelect.value; liveFetchTimings(); markDirty(); });
  methodSelect.addEventListener('change', () => { s.method = methodSelect.value; liveFetchTimings(); markDirty(); });
  cityInput.addEventListener('change', () => { s.city = cityInput.value.trim(); liveFetchTimings(); markDirty(); });

  const cityChips = el('div', { class: 'chip-row' });
  const countryBtn = el('button', { type: 'button', class: 'country-btn' });
  const countryPop = el('div', { class: 'country-pop' });
  const countrySearch = el('input', { type: 'search', placeholder: '🔍 ابحث بين ' + CFG.countries.length + '+ دولة (مثال: الإمارات، السعودية، قطر، مصر، UK)...' });
  const countryList = el('div', { class: 'country-list' });

  function drawCountryBtn() {
    const c = findCountry(s.country);
    countryBtn.innerHTML = '';
    countryBtn.appendChild(el('span', { text: c ? (c.flag + '  ' + c.ar + ' (' + c.en + ')') : ('🌍 ' + s.country) }));
    countryBtn.appendChild(el('span', { style: 'color:var(--muted);font-size:12px;', text: CFG.countries.length + '+ دولة ▾' }));
  }
  function drawCityChips() {
    cityChips.innerHTML = '';
    const c = findCountry(s.country);
    if (!c) return;
    c.cities.forEach((ct) => {
      const chip = el('button', { type: 'button', class: 'chip' + (s.city.toLowerCase() === ct.en.toLowerCase() ? ' active' : ''), text: ct.ar });
      chip.addEventListener('click', () => {
        s.city = ct.en; cityInput.value = ct.en;
        drawCityChips(); liveFetchTimings(); markDirty();
      });
      cityChips.appendChild(chip);
    });
  }
  function drawCountryList() {
    const q = countrySearch.value.trim().toLowerCase();
    countryList.innerHTML = '';
    const list = CFG.countries.filter((c) =>
      !q || c.ar.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) ||
      c.cities.some((x) => x.ar.toLowerCase().includes(q) || x.en.toLowerCase().includes(q))
    );
    list.forEach((c) => {
      const b = el('button', { type: 'button', class: 'country-opt' + (c.code === s.country ? ' selected' : '') }, [el('span', { text: c.flag }), el('span', { text: c.ar })]);
      b.addEventListener('click', () => {
        s.country = c.code; s.city = c.city; s.method = c.method;
        cityInput.value = c.city; methodSelect.value = c.method;
        countryPop.classList.remove('open');
        drawCountryBtn(); drawCityChips(); liveFetchTimings(); markDirty();
      });
      countryList.appendChild(b);
    });
  }
  countryBtn.addEventListener('click', () => { countryPop.classList.toggle('open'); if (countryPop.classList.contains('open')) { drawCountryList(); countrySearch.focus(); } });
  countrySearch.addEventListener('input', drawCountryList);
  countryPop.appendChild(countrySearch); countryPop.appendChild(countryList);
  drawCountryBtn(); drawCityChips();

  const prayersRow = el('div', { class: 'chip-row' });
  CFG.prayers.forEach((p) => {
    const chip = el('button', { type: 'button', class: 'chip' + (s.prayers.includes(p.key) ? ' active' : ''), text: p.emoji + ' ' + p.ar });
    chip.addEventListener('click', () => {
      if (s.prayers.includes(p.key)) { s.prayers = s.prayers.filter((x) => x !== p.key); chip.classList.remove('active'); }
      else { s.prayers.push(p.key); chip.classList.add('active'); }
      renderTimingsUI(); markDirty();
    });
    prayersRow.appendChild(chip);
  });

  const offsetGrid = el('div', { class: 'offset-grid' });
  CFG.prayers.forEach((p) => {
    const inp = el('input', { type: 'number', min: '-30', max: '30', value: String(s.offsets[p.key] || 0) });
    inp.addEventListener('input', () => { s.offsets[p.key] = Math.max(-30, Math.min(30, Math.round(Number(inp.value) || 0))); markDirty(); });
    offsetGrid.appendChild(el('div', { class: 'offset-cell' }, [el('span', { text: p.emoji + ' ' + p.ar }), inp]));
  });

  panes.location.appendChild(el('div', { class: 'card', style: 'margin-bottom:16px;' }, [
    el('h3', {}, ['🌍 اختر الدولة والإمارة / المنطقة', el('span', { class: 'sub', text: 'توقيت حي ومباشر لكل إمارة ومنطقة بالعالم' })]),
    el('div', { style: 'margin-bottom:14px;' }, [countryBtn, countryPop]),
    el('span', { style: 'font-size:12.5px;color:var(--muted);font-weight:700;display:block;margin-bottom:4px;', text: 'اختر الإمارة / المنطقة / المدينة (أبوظبي، دبي، الفجيرة، الشارقة، عجمان، أم القيوين...):' }),
    cityChips,
    el('div', { class: 'row2' }, [
      el('label', { class: 'field' }, [el('span', { text: 'أو اكتب اسم أي مدينة بالعالم بالإنجليزية' }), cityInput]),
      el('label', { class: 'field' }, [el('span', { text: 'طريقة الحساب' }), methodSelect]),
    ]),
    locPreviewBar,
    locPreviewMeta,
  ]));
  panes.location.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '📢 القناة والمنشن واللغة' }),
      el('label', { class: 'field' }, [el('span', { text: 'روم تنبيهات الصلاة والأذكار' }), chSelect]),
      el('div', { class: 'row2' }, [
        el('label', { class: 'field' }, [el('span', { text: 'المنشن عند الأذان' }), mentionSelect]),
        el('label', { class: 'field' }, [el('span', { text: 'اللغة' }), langSelect]),
      ]),
      el('label', { class: 'field' }, [el('span', { text: 'المذهب (وقت العصر)' }), schoolSelect]),
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '🕌 الصلوات وتعديل الدقائق' }),
      prayersRow,
      el('span', { style: 'font-size:12px;color:var(--muted);display:block;margin:8px 0 6px;', text: 'تعديل دقيق بالدقائق (-30 إلى +30) لمطابقة مسجد منطقتك:' }),
      offsetGrid,
    ]),
  ]));

  /* ── TAB 3: Schedules & Adhkar ── */
  const preMin = el('input', { type: 'number', min: '1', max: '60', value: String(s.preMinutes) });
  preMin.addEventListener('input', () => { s.preMinutes = Number(preMin.value); markDirty(); });
  const afterMin = el('input', { type: 'number', min: '1', max: '120', value: String(s.afterMinutes) });
  afterMin.addEventListener('input', () => { s.afterMinutes = Number(afterMin.value); markDirty(); });
  const dailyTime = el('input', { type: 'time', value: s.dailyScheduleTime || '00:05' });
  dailyTime.addEventListener('input', () => { s.dailyScheduleTime = dailyTime.value; markDirty(); });
  const mornMin = el('input', { type: 'number', min: '1', max: '180', value: String(s.morningDelay || 27) });
  mornMin.addEventListener('input', () => { s.morningDelay = Number(mornMin.value); markDirty(); });
  const eveMin = el('input', { type: 'number', min: '1', max: '180', value: String(s.eveningDelay || 27) });
  eveMin.addEventListener('input', () => { s.eveningDelay = Number(eveMin.value); markDirty(); });

  panes.schedule.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '⏰ تنبيهات الصلاة والجدول اليومي' }),
      makeToggle('تذكير قبل الأذان', 'إيمبد بدون منشن مع عداد حي <t:UNIX:R>', s.preReminder, (v) => { s.preReminder = v; markDirty(); }),
      makeToggle('تنبيه وقت الأذان', 'إرسال إيمبد الأذان بالمنشن المحدد', s.adhan, (v) => { s.adhan = v; markDirty(); }),
      makeToggle('إرفاق صوت الأذان (MP3)', 'إرسال ملف adhan.mp3 مع الأذان', s.adhanAudio, (v) => { s.adhanAudio = v; markDirty(); }),
      makeToggle('📅 نشر جدول اليوم تلقائياً', 'يرسل جدول الصلوات الخمس + الشروق + الهجري يومياً', Boolean(s.dailySchedule), (v) => { s.dailySchedule = v; markDirty(); }),
      el('div', { class: 'row2', style: 'margin-top:12px;' }, [
        el('label', { class: 'field' }, [el('span', { text: 'دقائق قبل الأذان' }), preMin]),
        el('label', { class: 'field' }, [el('span', { text: 'وقت نشر الجدول اليومي' }), dailyTime]),
      ]),
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '📿 الأذكار وسورة الكهف' }),
      makeToggle('أذكار ما بعد الصلاة', 'تُرسل تلقائياً بعد كل صلاة', s.afterPrayer, (v) => { s.afterPrayer = v; markDirty(); }),
      makeToggle('أذكار الصباح', 'تُرسل تلقائياً بعد صلاة الفجر', s.morning, (v) => { s.morning = v; markDirty(); }),
      makeToggle('أذكار المساء', 'تُرسل تلقائياً بعد صلاة العصر', s.evening, (v) => { s.evening = v; markDirty(); }),
      makeToggle('📖 تذكير سورة الكهف (الجمعة)', 'كل يوم جمعة الساعة 09:00 بتوقيت منطقتك', s.fridayKahf !== false, (v) => { s.fridayKahf = v; markDirty(); }),
      el('div', { class: 'row2', style: 'margin-top:12px;' }, [
        el('label', { class: 'field' }, [el('span', { text: 'تأخير ما بعد الصلاة (د)' }), afterMin]),
        el('label', { class: 'field' }, [el('span', { text: 'أذكار الصباح / المساء (د)' }), mornMin]),
      ]),
    ]),
  ]));

  /* ── TAB 4: Luxury Embed Designer ── */
  const styleChips = el('div', { class: 'chip-row' });
  [['luxury', '✨ فاخر (موصى به)'], ['detailed', '📅 مفصّل مع جدول'], ['minimal', '💎 أنيق مختصر'], ['classic', '🕰️ كلاسيكي']].forEach(([v, lbl]) => {
    const b = el('button', { type: 'button', class: 'chip' + ((s.embedStyle || 'luxury') === v ? ' active' : ''), text: lbl });
    b.addEventListener('click', () => { s.embedStyle = v; styleChips.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); updatePreviews(); });
    styleChips.appendChild(b);
  });

  const bannerGallery = el('div', { class: 'banner-gallery' });
  const imgInput = el('input', { type: 'url', value: s.imageUrl || '', placeholder: 'https://... صورة أو GIF مخصصة' });
  const imgWrap = el('label', { class: 'field', style: s.embedBannerMode === 'custom' ? '' : 'display:none;' }, [el('span', { text: 'رابط الصورة المخصصة للـ Embed' }), imgInput]);
  imgInput.addEventListener('input', () => { s.imageUrl = imgInput.value.trim(); updatePreviews(); });

  [
    ['auto',     '🔄 تلقائي حسب الصلاة', CFG.bannerTwilight],
    ['twilight', '🌙 مسجد الغسق',       CFG.bannerTwilight],
    ['dawn',     '🌅 مسجد الفجر',       CFG.bannerDawn],
    ['day',      '☀️ المسجد النهاري',   CFG.bannerDay],
    ['custom',   '🔗 رابط مخصص',        ''],
    ['none',     '🚫 بدون صورة',        ''],
  ].forEach(([mode, lbl, imgSrc]) => {
    const tile = el('button', { type: 'button', class: 'bg-tile' + ((s.embedBannerMode || 'auto') === mode ? ' active' : '') }, [
      imgSrc ? el('img', { src: imgSrc, alt: '' }) : null,
      el('span', { text: lbl }),
    ]);
    tile.addEventListener('click', () => {
      s.embedBannerMode = mode;
      bannerGallery.querySelectorAll('.bg-tile').forEach((x) => x.classList.remove('active'));
      tile.classList.add('active');
      imgWrap.style.display = mode === 'custom' ? 'block' : 'none';
      updatePreviews();
    });
    bannerGallery.appendChild(tile);
  });

  const colorPicker = el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#e5bf52' });
  const colorText = el('input', { type: 'text', value: s.embedColor || '#e5bf52', maxlength: '7' });
  const swatchRow = el('div', { class: 'chip-row' });
  function syncSwatches() { swatchRow.querySelectorAll('.swatch').forEach((x) => x.classList.toggle('active', x.dataset.c === String(s.embedColor).toLowerCase())); }
  CFG.presets.forEach((pr) => {
    const b = el('button', { type: 'button', class: 'swatch' }, [el('i', { style: 'background:' + pr.color }), pr.name]);
    b.dataset.c = pr.color.toLowerCase();
    b.addEventListener('click', () => { s.embedColor = pr.color; colorPicker.value = pr.color; colorText.value = pr.color; syncSwatches(); updatePreviews(); });
    swatchRow.appendChild(b);
  });
  syncSwatches();
  colorPicker.addEventListener('input', () => { s.embedColor = colorPicker.value; colorText.value = colorPicker.value; syncSwatches(); updatePreviews(); });
  colorText.addEventListener('input', () => { s.embedColor = colorText.value.trim(); if (/^#[0-9a-f]{6}$/i.test(s.embedColor)) colorPicker.value = s.embedColor; syncSwatches(); updatePreviews(); });

  const authorInput = el('input', { type: 'text', maxlength: '100', value: s.embedAuthor || '', placeholder: 'ترويسة اختيارية فوق العنوان...' });
  authorInput.addEventListener('input', () => { s.embedAuthor = authorInput.value; updatePreviews(); });
  const titleInput = el('input', { type: 'text', maxlength: '200', value: s.adhanTitle || '' });
  titleInput.addEventListener('input', () => { s.adhanTitle = titleInput.value; updatePreviews(); });
  const msgInput = el('textarea', { maxlength: '500', placeholder: 'دعاء أو آية أو رسالة داخل الإيمبد...' });
  msgInput.value = s.customMessage || '';
  msgInput.addEventListener('input', () => { s.customMessage = msgInput.value; updatePreviews(); });
  const footerInput = el('input', { type: 'text', maxlength: '120', value: s.embedFooter || '', placeholder: 'مثال: مسجد النور (يضاف مع ' + CFG.credit + ')' });
  footerInput.addEventListener('input', () => { s.embedFooter = footerInput.value; updatePreviews(); });

  const thumbSelect = el('select');
  [['logo', 'شعار MLJ-PARY-BOY الفخم'], ['server', 'أيقونة السيرفر'], ['custom', 'رابط مخصص'], ['none', 'بدون صورة مصغّرة']].forEach(([v, t]) => {
    const o = el('option', { value: v, text: t }); if (v === (s.thumbnailMode || 'logo')) o.selected = true; thumbSelect.appendChild(o);
  });
  const thumbUrl = el('input', { type: 'url', value: s.thumbnailUrl || '', placeholder: 'https://...' });
  const thumbWrap = el('label', { class: 'field', style: s.thumbnailMode === 'custom' ? '' : 'display:none;' }, [el('span', { text: 'رابط الصورة المصغّرة' }), thumbUrl]);
  thumbSelect.addEventListener('change', () => { s.thumbnailMode = thumbSelect.value; thumbWrap.style.display = s.thumbnailMode === 'custom' ? 'block' : 'none'; updatePreviews(); });
  thumbUrl.addEventListener('input', () => { s.thumbnailUrl = thumbUrl.value.trim(); updatePreviews(); });

  const duaChips = el('div', { class: 'chip-row' });
  QUICK_DUAS.forEach((d) => {
    const b = el('button', { type: 'button', class: 'chip', text: d.slice(0, 22) + '...' });
    b.addEventListener('click', () => { msgInput.value = d; s.customMessage = d; updatePreviews(); });
    duaChips.appendChild(b);
  });

  const pvPrayers = el('div', { class: 'chip-row' });
  CFG.prayers.forEach((p, idx) => {
    const b = el('button', { type: 'button', class: 'chip' + (idx === 0 ? ' active' : ''), text: p.emoji + ' ' + p.ar });
    b.addEventListener('click', () => { previewKey = p.key; pvPrayers.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); updatePreviews(); });
    pvPrayers.appendChild(b);
  });

  panes.embed.appendChild(el('div', { class: 'split' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🎨 مصمم إيمبد الأذان الاحترافي' }),
      el('span', { style: 'font-size:12.5px;color:var(--muted);font-weight:700;', text: '1. اختر تصميم الإيمبد' }), styleChips,
      el('span', { style: 'font-size:12.5px;color:var(--muted);font-weight:700;', text: '2. اختر خلفية المسجد (تتبدل تلقائياً مع كل صلاة!)' }), bannerGallery, imgWrap,
      el('span', { style: 'font-size:12.5px;color:var(--muted);font-weight:700;', text: '3. اللون' }), swatchRow,
      el('label', { class: 'field' }, [el('span', { text: 'لون مخصص (Hex)' }), el('div', { class: 'color-row' }, [colorPicker, colorText])]),
      el('div', { class: 'row2' }, [
        el('label', { class: 'field' }, [el('span', { text: 'عنوان الأذان ({prayer} {emoji} {time})' }), titleInput]),
        el('label', { class: 'field' }, [el('span', { text: 'الترويسة (Author — اختياري)' }), authorInput]),
      ]),
      el('label', { class: 'field' }, [el('span', { text: 'الدعاء أو الرسالة الإضافية' }), msgInput]),
      duaChips,
      el('div', { class: 'row2' }, [
        el('label', { class: 'field' }, [el('span', { text: 'التذييل (Footer)' }), footerInput]),
        el('label', { class: 'field' }, [el('span', { text: 'الصورة المصغّرة' }), thumbSelect]),
      ]),
      thumbWrap,
      makeToggle('إظهار التاريخ الهجري', '', s.showHijriDate !== false, (v) => { s.showHijriDate = v; updatePreviews(); }),
      makeToggle('إظهار وقت الشروق', '', Boolean(s.showSunrise), (v) => { s.showSunrise = v; updatePreviews(); }),
      makeToggle('إظهار عداد الصلاة القادمة الحي', '', s.showCountdown !== false, (v) => { s.showCountdown = v; updatePreviews(); }),
      makeToggle('زر لوحة التحكم أسفل الرسالة', '', s.showDashboardButton !== false, (v) => { s.showDashboardButton = v; updatePreviews(); }),
    ]),
    el('div', { class: 'sticky-col' }, [
      el('div', { class: 'card' }, [
        el('h3', { text: '👁️ معاينة حية مطابقة لـ Discord' }),
        pvPrayers,
        el('div', { class: 'dc-box' }, [
          el('div', { class: 'dc-head' }, [dcAvatarImg, el('div', {}, [dcBotName, el('span', { class: 'dc-app', text: 'APP' }), el('span', { class: 'dc-time', text: 'اليوم' })])]),
          dcMention,
          dcEmbed,
          dcBtnRow,
        ]),
      ]),
    ]),
  ]));

  /* ── TAB 5: Bot Profile & Identity ── */
  const nickInput = el('input', { type: 'text', maxlength: '32', value: s.botNickname || '', placeholder: 'اتركه فارغاً للاسم الافتراضي' });
  nickInput.addEventListener('input', () => { s.botNickname = nickInput.value; updatePreviews(); });
  const bioInput = el('textarea', { maxlength: '190', placeholder: 'نبذة البوت داخل هذا السيرفر...' });
  bioInput.value = s.botBio || ''; bioInput.addEventListener('input', () => { s.botBio = bioInput.value; updatePreviews(); });

  const avMode = el('select');
  [['server', 'نسخ أيقونة السيرفر تلقائياً'], ['logo', 'شعار MLJ-PARY-BOY الفخم'], ['custom', 'رابط صورة مخصص'], ['default', 'الأيقونة الافتراضية']].forEach(([v, t]) => {
    const o = el('option', { value: v, text: t }); if (v === (s.avatarMode || 'server')) o.selected = true; avMode.appendChild(o);
  });
  const avUrl = el('input', { type: 'url', value: s.customAvatarUrl || '', placeholder: 'https://...' });
  const avWrap = el('label', { class: 'field', style: s.avatarMode === 'custom' ? '' : 'display:none;' }, [el('span', { text: 'رابط الأيقونة المخصصة' }), avUrl]);
  avMode.addEventListener('change', () => { s.avatarMode = avMode.value; s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server'; avWrap.style.display = s.avatarMode === 'custom' ? 'block' : 'none'; updatePreviews(); });
  avUrl.addEventListener('input', () => { s.customAvatarUrl = avUrl.value.trim(); updatePreviews(); });

  const bnMode = el('select');
  [['server', 'نسخ بانر السيرفر تلقائياً'], ['logo', 'بانر المسجد الليلي الفخم'], ['custom', 'رابط بانر مخصص'], ['default', 'البانر الافتراضي']].forEach(([v, t]) => {
    const o = el('option', { value: v, text: t }); if (v === (s.bannerMode || 'server')) o.selected = true; bnMode.appendChild(o);
  });
  const bnUrl = el('input', { type: 'url', value: s.customBannerUrl || '', placeholder: 'https://...' });
  const bnWrap = el('label', { class: 'field', style: s.bannerMode === 'custom' ? '' : 'display:none;' }, [el('span', { text: 'رابط البانر المخصص' }), bnUrl]);
  bnMode.addEventListener('change', () => { s.bannerMode = bnMode.value; s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server'; bnWrap.style.display = s.bannerMode === 'custom' ? 'block' : 'none'; updatePreviews(); });
  bnUrl.addEventListener('input', () => { s.customBannerUrl = bnUrl.value.trim(); updatePreviews(); });

  panes.profile.appendChild(el('div', { class: 'split' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🤖 هوية ومظهر البوت داخل هذا السيرفر' }),
      el('label', { class: 'field' }, [el('span', { text: 'اسم البوت داخل السيرفر (Nickname)' }), nickInput]),
      el('label', { class: 'field' }, [el('span', { text: 'نبذة البوت (Bio — اختياري)' }), bioInput]),
      el('label', { class: 'field' }, [el('span', { text: 'مصدر الأيقونة' }), avMode]), avWrap,
      el('label', { class: 'field' }, [el('span', { text: 'مصدر البانر' }), bnMode]), bnWrap,
      el('button', {
        type: 'button', class: 'btn btn-primary', text: '🔄 حفظ وتطبيق الشكل الآن',
        onclick: async (ev) => {
          const btn = ev.currentTarget; btn.disabled = true;
          try {
            const sr = await api('/api/guilds/' + encodeURIComponent(guildId) + '/settings', { method: 'POST', body: JSON.stringify(s) });
            savedSnap = JSON.stringify(sr.settings);
            const r = await api('/api/guilds/' + encodeURIComponent(guildId) + '/profile-sync', { method: 'POST' });
            markDirty(); toast(r.message || 'تم تحديث شكل البوت!');
          } catch (err) { toast('❌ ' + err.message, true); } finally { btn.disabled = false; }
        },
      }),
    ]),
    el('div', { class: 'card' }, [
      el('h3', { text: '👁️ معاينة بطاقة البوت' }),
      el('div', { class: 'pc' }, [
        el('div', { class: 'pc-banner' }, [pcBannerImg]),
        el('div', { class: 'pc-body' }, [pcAvatarImg, pcName, el('span', { class: 'dc-app', style: 'display:inline-block;margin-top:4px;', text: 'APP' }), pcBio]),
      ]),
    ]),
  ]));

  /* ── TAB 6: Commands & Share Links ── */
  const cmds = [
    ['/panel', '🎛️ لوحة تحكم تفاعلية كاملة داخل دسكورد (بدون فتح الموقع)'],
    ['/setup', '🛠️ ضبط القناة والدولة والإمارة/المدينة مع بحث تلقائي'],
    ['/info', 'ℹ️ معلومات البوت ورابط الموقع والدعوة'],
    ['/dashboard', '🌐 رابط لوحة تحكم هذا السيرفر'],
    ['/prayertimes', '🕌 مواقيت اليوم + الشروق + التاريخ الهجري + القبلة'],
    ['/nextprayer', '⏳ الصلاة القادمة مع العداد التنازلي'],
    ['/qibla', '🧭 اتجاه القبلة لمدينة السيرفر'],
    ['/hijri', '📅 التاريخ الهجري والميلادي اليوم'],
    ['/dua', '🤲 دعاء مبارك عشوائي'],
    ['/azkar • /sabah • /masa • /kahf', '📿 الأذكار وسورة الكهف'],
    ['/settings • /testadhan', '⚙️ عرض الإعدادات وتجربة الأذان (للإدارة)'],
  ];
  const tbl = el('table', { class: 'cmd-table' });
  cmds.forEach(([k, d]) => tbl.appendChild(el('tr', {}, [el('td', { style: 'width:210px;' }, [el('code', { class: 'inline', text: k })]), el('td', { style: 'color:var(--muted);', text: d })])));
  panes.links.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [
      el('h3', { text: '🔗 روابط المشاركة و Info البوت' }),
      el('small', { style: 'color:var(--muted);font-weight:700;display:block;margin-bottom:5px;', text: 'رابط تعديل هذا السيرفر:' }),
      makeCopyRow(serverEditUrl, 'تم نسخ رابط السيرفر!'),
      el('small', { style: 'color:var(--muted);font-weight:700;display:block;margin-bottom:5px;', text: 'رابط الموقع (ضعه في About Me للبوت):' }),
      makeCopyRow(CFG.baseUrl, 'تم نسخ رابط الموقع!'),
      CFG.inviteUrl ? el('div', {}, [el('small', { style: 'color:var(--muted);font-weight:700;display:block;margin-bottom:5px;', text: 'رابط دعوة البوت لأي سيرفر:' }), makeCopyRow(CFG.inviteUrl, 'تم نسخ رابط الدعوة!')]) : null,
    ]),
    el('div', { class: 'card' }, [el('h3', { text: '⌨️ أوامر الشرطة (Slash Commands)' }), tbl]),
  ]));

  /* ── Save Bar ── */
  const saveBtn = el('button', {
    type: 'button', class: 'btn btn-gold', text: '💾 حفظ كل التعديلات',
    onclick: async () => {
      saveBtn.disabled = true;
      try {
        const res = await api('/api/guilds/' + encodeURIComponent(guildId) + '/settings', { method: 'POST', body: JSON.stringify(s) });
        Object.assign(s, res.settings); s.prayers = [...res.settings.prayers]; s.offsets = { ...res.settings.offsets };
        savedSnap = JSON.stringify(s);
        if (res.timings) liveTimings = res.timings;
        if (res.sunrise) liveSunrise = res.sunrise;
        if (res.hijri) liveHijri = res.hijri;
        if (res.qibla) liveQibla = res.qibla;
        if (res.timezone) liveTz = res.timezone;
        renderTimingsUI(); tickClock(); updatePreviews();
        toast('✅ تم حفظ كل التعديلات بنجاح!');
      } catch (err) { toast('❌ ' + err.message, true); } finally { saveBtn.disabled = false; }
    },
  });

  app.appendChild(el('div', { class: 'sticky-actions' }, [
    el('div', { style: 'display:flex;align-items:center;gap:9px;' }, [dirtyDot, dirtyLabel]),
    el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
      el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: '🔔 تجربة الأذان', onclick: () => sendQuick('adhan', 'تم إرسال التنبيه التجريبي!') }),
      saveBtn,
    ]),
  ]));

  updatePreviews();
  window.onkeydown = (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') { ev.preventDefault(); if (!saveBtn.disabled) saveBtn.click(); }
  };
}

async function boot() {
  if (!CFG.configured) { renderTopActions(); return renderLanding(); }
  try {
    const me = await api('/api/me');
    ME = me.user; CSRF = me.csrfToken;
    renderTopActions();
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
