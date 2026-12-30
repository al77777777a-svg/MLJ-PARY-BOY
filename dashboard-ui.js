// ─── وقت الصلاة | Prayer Time — Flagship Glass UI (Made by MsTe) ─
// Clean Custom Status preview (no "Watching"), clickable About Me preview,
// Owner global bot-config studio, 5 mosque prayer themes + Ramadan, visual tiles.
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

function renderHtmlPage({ configured, baseUrl, inviteUrl, botName, guildCount = 0, botProfile = null }) {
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
        botProfile: botProfile || {
            description: `🕌 بوت مواقيت الصلاة والأذكار\n🌐 ${baseUrl}\n\n• 220+ دولة • 5 ثيمات مساجد • رمضان والأعياد\n• الأذان الصوتي • ساعة التوقيت • /panel • /tasbih\n\n${APP_NAME} • ${CREDIT_TEXT} ✨`,
            tags: ['prayer', 'islamic', 'adhkar', 'ramadan', 'arabic'],
            statusType: 'custom',
            onlineStatus: 'online',
            statusLines: ['🕌 /panel • مواقيت الصلاة والأذكار'],
        },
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
<meta name="description" content="${APP_NAME} — بوت مواقيت الصلاة والأذكار الفاخر على Discord (220+ دولة، رمضان والأعياد، الأذان الصوتي). ${CREDIT_TEXT}">
<meta name="theme-color" content="#050b16">
<meta property="og:title" content="${safeTitle}">
<meta property="og:description" content="تحكم كامل ببوت الصلاة لكل سيرفر من المتصفح أو داخل دسكورد عبر /panel. ${CREDIT_TEXT}">
<meta property="og:image" content="${ogImg}">
<link rel="icon" type="image/jpeg" href="/assets/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800;900&family=Inter:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #040914;
    --glass: rgba(10, 17, 32, 0.72);
    --glass-hi: rgba(14, 23, 42, 0.84);
    --border: rgba(255, 255, 255, 0.1);
    --border-gold: rgba(235, 198, 98, 0.34);
    --gold: #e8c35a;
    --gold-hi: #fae6a2;
    --emerald: #34d399;
    --text: #f8fafc;
    --muted: #9eb3cf;
    --danger: #f87171;
    --input: rgba(4, 9, 20, 0.82);
    --dc-bg: #313338;
    --dc-card: #2b2d31;
    --dc-profile: #111214;
    --dc-text: #dbdee1;
    --radius: 22px;
    --shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; min-height: 100vh; }
  body {
    font-family: 'Tajawal', 'Inter', system-ui, sans-serif;
    background: var(--bg); color: var(--text);
    display: flex; flex-direction: column; overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
  }
  .bg-scene {
    position: fixed; inset: 0; z-index: -2;
    background: url('/assets/banner-twilight.jpg') center 38% / cover no-repeat;
    transform: scale(1.03);
    filter: saturate(1.1) contrast(1.04);
  }
  .bg-scrim {
    position: fixed; inset: 0; z-index: -1;
    background:
      radial-gradient(960px 440px at 84% -5%, rgba(232,195,90,.16), transparent 60%),
      radial-gradient(760px 420px at 14% 4%, rgba(56,189,248,.14), transparent 58%),
      linear-gradient(180deg, rgba(4,9,20,.38) 0%, rgba(5,11,24,.72) 50%, rgba(4,9,20,.96) 100%);
    pointer-events: none;
  }
  .wrap { max-width: 1200px; width: 100%; margin: 0 auto; padding: 18px 20px 56px; flex: 1; }
  .flag-img { width: 18px; height: 13px; border-radius: 2px; object-fit: cover; vertical-align: -2px; display: inline-block; box-shadow: 0 0 0 1px rgba(255,255,255,.16); }

  /* ── Navbar ── */
  header.topbar {
    position: sticky; top: 14px; z-index: 60;
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    padding: 9px 14px; border-radius: 999px;
    background: rgba(7, 13, 26, 0.72); border: 1px solid var(--border);
    backdrop-filter: blur(26px) saturate(1.5);
    -webkit-backdrop-filter: blur(26px) saturate(1.5);
    box-shadow: 0 14px 44px rgba(0, 0, 0, .42), inset 0 1px 0 rgba(255,255,255,.06);
    margin-bottom: 26px;
  }
  .brand { display: flex; align-items: center; gap: 11px; text-decoration: none; color: inherit; }
  .brand-logo { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1.5px solid var(--border-gold); box-shadow: 0 0 22px rgba(232,195,90,.28); }
  .brand-txt { display: flex; flex-direction: column; line-height: 1.15; }
  .brand-txt strong { font-family: 'Inter', 'Tajawal', sans-serif; font-size: 15.5px; font-weight: 800; letter-spacing: .5px; }
  .brand-txt small { font-size: 11px; font-weight: 700; color: var(--gold-hi); display: inline-flex; align-items: center; gap: 5px; }
  .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--emerald); box-shadow: 0 0 10px var(--emerald); display: inline-block; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .4; } }
  .top-actions { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
  .user-chip { display: inline-flex; align-items: center; gap: 7px; padding: 3px 11px 3px 5px; border-radius: 999px; background: rgba(255,255,255,.06); border: 1px solid var(--border); font-size: 12.5px; font-weight: 700; }
  .owner-pill { background: rgba(232,195,90,.16); border: 1px solid var(--border-gold); color: var(--gold-hi); font-size: 10.5px; font-weight: 800; padding: 2px 8px; border-radius: 999px; }
  .avatar { width: 29px; height: 29px; border-radius: 50%; object-fit: cover; border: 1.5px solid var(--gold); }

  /* ── Buttons ── */
  .btn {
    border: 1px solid transparent; border-radius: 999px; padding: 10px 20px;
    font-family: inherit; font-weight: 800; font-size: 13.5px; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    text-decoration: none; white-space: nowrap;
    transition: transform .15s ease, box-shadow .18s ease, background .15s ease, border-color .15s ease;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1.5px); }
  .btn:disabled { opacity: .5; cursor: not-allowed; }
  .btn-sm { padding: 7px 14px; font-size: 12.5px; }
  .btn-gold { background: linear-gradient(135deg, #fceaa8, #d9ae3e); color: #191202; box-shadow: 0 10px 28px rgba(232,195,90,.28); }
  .btn-primary { background: linear-gradient(135deg, #4ae3ad, #0f8e64); color: #021a11; box-shadow: 0 10px 26px rgba(52,211,153,.24); }
  .btn-glass { background: rgba(255,255,255,.065); color: var(--text); border-color: rgba(255,255,255,.14); backdrop-filter: blur(12px); }
  .btn-glass:hover:not(:disabled) { background: rgba(232,195,90,.12); border-color: var(--border-gold); }
  .btn-danger { background: rgba(248,113,113,.13); color: #fecaca; border-color: rgba(248,113,113,.35); }

  /* ── Surface Card ── */
  .card {
    background: var(--glass); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 22px;
    backdrop-filter: blur(24px) saturate(1.35);
    -webkit-backdrop-filter: blur(24px) saturate(1.35);
    box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,.05);
  }
  .card h3 { margin: 0 0 14px; font-size: 15.5px; font-weight: 800; color: var(--gold-hi); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .card h3 .sub { font-size: 12px; color: var(--muted); font-weight: 600; margin-right: auto; }

  /* ── Editorial Hero ── */
  .hero { text-align: center; padding: 34px 14px 28px; margin-bottom: 18px; }
  .hero-logo-wrap { position: relative; width: 96px; height: 96px; margin: 0 auto 14px; }
  .hero-logo-wrap::before { content: ""; position: absolute; inset: -10px; border-radius: 50%; background: radial-gradient(circle, rgba(232,195,90,.35), transparent 68%); filter: blur(10px); }
  .hero-logo { position: relative; width: 96px; height: 96px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(250,230,162,.75); box-shadow: 0 16px 40px rgba(0,0,0,.6); }
  .badge { display: inline-flex; align-items: center; gap: 7px; padding: 5px 15px; border-radius: 999px; font-size: 12px; font-weight: 800; background: rgba(7,13,26,.7); color: var(--gold-hi); border: 1px solid var(--border-gold); margin-bottom: 14px; }
  .hero h1 { font-size: clamp(30px, 5vw, 52px); margin: 0 0 12px; font-weight: 900; line-height: 1.18; letter-spacing: -.5px; text-shadow: 0 8px 34px rgba(0,0,0,.6); }
  .hero h1 span { background: linear-gradient(135deg, #fff4c9 0%, #e5b942 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .hero p { color: #d5e2f2; max-width: 560px; margin: 0 auto 24px; line-height: 1.75; font-size: 16px; }
  .hero-actions { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }

  .stats-row {
    display: grid; grid-template-columns: repeat(4, 1fr);
    background: var(--glass); border: 1px solid var(--border); border-radius: 20px;
    backdrop-filter: blur(22px); overflow: hidden; margin-bottom: 22px;
    box-shadow: var(--shadow);
  }
  .stat { padding: 18px 12px; text-align: center; border-left: 1px solid var(--border); }
  .stat:last-child { border-left: 0; }
  .stat .num { font-family: 'Inter', 'Tajawal', sans-serif; font-size: 26px; font-weight: 800; color: var(--gold-hi); line-height: 1.1; }
  .stat .lbl { font-size: 12px; color: var(--muted); font-weight: 700; margin-top: 4px; }

  /* ── Dual Interactive Showcase ── */
  .demo-grid { display: grid; grid-template-columns: .92fr 1.08fr; gap: 18px; margin-bottom: 22px; align-items: stretch; }
  .seg-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; background: rgba(4,9,20,.65); border: 1px solid var(--border); margin-bottom: 14px; }
  .seg-btn { border: 0; background: transparent; color: var(--muted); padding: 7px 14px; border-radius: 999px; font-family: inherit; font-weight: 800; font-size: 12.5px; cursor: pointer; transition: .15s; }
  .seg-btn.active { background: rgba(232,195,90,.2); color: var(--gold-hi); }

  .prayer-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 10px 0 14px; }
  .p-tile {
    position: relative; height: 68px; border-radius: 13px; overflow: hidden;
    border: 2px solid rgba(255,255,255,.1); background: #0a1426; cursor: pointer;
    display: flex; align-items: flex-end; justify-content: center; padding: 6px;
    font-family: inherit; font-size: 12px; font-weight: 800; color: #fff;
    transition: transform .14s, border-color .14s, box-shadow .14s;
  }
  .p-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .78; transition: opacity .15s, transform .2s; }
  .p-tile::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 25%, rgba(0,0,0,.78) 100%); }
  .p-tile span { position: relative; z-index: 2; }
  .p-tile:hover img { opacity: .96; transform: scale(1.04); }
  .p-tile.active { border-color: var(--gold-hi); box-shadow: 0 0 18px rgba(232,195,90,.35); }
  .p-tile.active img { opacity: 1; }

  .feature-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 18px; }
  .feat { background: var(--glass); border: 1px solid var(--border); border-radius: 18px; padding: 18px; backdrop-filter: blur(20px); transition: transform .15s, border-color .15s; }
  .feat:hover { transform: translateY(-2px); border-color: var(--border-gold); }
  .feat-ico { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; background: rgba(232,195,90,.12); border: 1px solid rgba(232,195,90,.28); font-size: 19px; margin-bottom: 10px; }
  .feat strong { display: block; font-size: 14.5px; margin-bottom: 4px; color: var(--text); }
  .feat small { color: var(--muted); font-size: 12.5px; line-height: 1.6; display: block; }

  /* ── Discord Embed & Profile Popover Previews ── */
  .dc-box { background: var(--dc-bg); border-radius: 18px; padding: 18px; border: 1px solid rgba(255,255,255,.09); box-shadow: 0 22px 54px rgba(0,0,0,.5); height: 100%; display: flex; flex-direction: column; justify-content: center; }
  .dc-head { display: flex; align-items: center; gap: 10px; margin-bottom: 7px; }
  .dc-avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .dc-head-meta { display: flex; align-items: center; gap: 6px; direction: ltr; unicode-bidi: isolate; }
  .dc-name { font-weight: 800; font-size: 15px; color: #fff; }
  .dc-app { background: #5865f2; color: #fff; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 4px; direction: ltr; }
  .dc-time { font-size: 11px; color: #949ba4; }
  .dc-mention { direction: ltr; unicode-bidi: isolate; color: #c9cdfb; background: rgba(88,101,242,.34); padding: 1px 7px; border-radius: 4px; font-size: 13px; font-weight: 700; display: inline-block; margin-bottom: 7px; width: fit-content; }
  .dc-embed { background: var(--dc-card); border-right: 4px solid var(--gold); border-radius: 8px; padding: 14px 15px; }
  .dc-author { font-size: 12.5px; font-weight: 700; color: #f2f3f5; margin-bottom: 5px; display: flex; align-items: center; gap: 6px; }
  .dc-top { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
  .dc-title { font-weight: 900; font-size: 15px; color: #fff; margin-bottom: 5px; }
  .dc-desc { font-size: 12.5px; color: var(--dc-text); margin-bottom: 9px; white-space: pre-wrap; line-height: 1.6; border-right: 2px solid rgba(255,255,255,.2); padding-right: 9px; }
  .dc-fields { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
  .dc-fn { font-size: 11.5px; font-weight: 800; color: #f2f3f5; }
  .dc-fv { font-size: 15px; font-weight: 800; color: var(--dc-text); font-family: 'Inter', 'Tajawal', sans-serif; }
  .dc-fv small { display: block; font-size: 11px; font-weight: 600; color: #949ba4; }
  .dc-thumb { width: 66px; height: 66px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
  .dc-img { width: 100%; max-height: 210px; object-fit: cover; border-radius: 8px; margin-top: 10px; display: block; }
  .dc-footer { font-size: 11.5px; color: #949ba4; margin-top: 9px; display: flex; align-items: center; gap: 6px; }
  .dc-btn-row { margin-top: 9px; }
  .dc-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 4px; background: #4e5058; color: #fff; font-size: 12px; font-weight: 700; text-decoration: none; }

  .pc { background: var(--dc-profile); border-radius: 18px; overflow: hidden; border: 1px solid rgba(255,255,255,.1); box-shadow: 0 22px 54px rgba(0,0,0,.5); }
  .pc-banner { height: 124px; background: linear-gradient(120deg, #0d1d3a, #1d3557); position: relative; }
  .pc-banner img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .pc-body { padding: 0 18px 20px; position: relative; }
  .pc-av-wrap { position: relative; width: 82px; height: 82px; margin-top: -41px; }
  .pc-avatar { width: 82px; height: 82px; border-radius: 50%; object-fit: cover; border: 5px solid var(--dc-profile); display: block; background: #0d1d3a; }
  .pc-status-dot { position: absolute; bottom: 5px; left: 5px; width: 18px; height: 18px; border-radius: 50%; background: #23a55a; border: 4px solid var(--dc-profile); }
  .pc-status-bubble {
    margin: 10px 0 12px; display: inline-flex; align-items: center; gap: 6px;
    padding: 6px 12px; border-radius: 12px;
    background: #1e1f22; border: 1px solid rgba(255,255,255,.08);
    font-size: 12.5px; color: #f2f3f5; font-weight: 600;
  }
  .pc-name { font-size: 19px; font-weight: 900; color: #fff; margin-top: 6px; display: flex; align-items: center; gap: 7px; direction: ltr; unicode-bidi: isolate; justify-content: flex-end; }
  .pc-section { background: #1e1f22; border-radius: 12px; padding: 12px 14px; margin-top: 10px; }
  .pc-section h4 { margin: 0 0 6px; font-size: 11px; color: #949ba4; text-transform: uppercase; letter-spacing: .5px; }
  .pc-bio { font-size: 12.5px; color: #dbdee1; line-height: 1.65; white-space: pre-wrap; }
  .pc-bio a { color: #00a8fc; text-decoration: none; font-weight: 700; }
  .pc-bio a:hover { text-decoration: underline; }
  .pc-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
  .pc-tag { background: #2b2d31; color: #c4c8cf; font-size: 11px; padding: 3px 8px; border-radius: 6px; font-family: 'Inter', sans-serif; }

  /* ── Owner & Server Grid ── */
  .owner-banner { background: linear-gradient(135deg, rgba(232,195,90,.16), rgba(9,17,32,.84)); border: 1px solid var(--border-gold); border-radius: 22px; padding: 18px 20px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; backdrop-filter: blur(22px); }
  .owner-banner h2 { margin: 0 0 2px; font-size: 19px; color: var(--gold-hi); font-weight: 900; }
  .guild-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(295px, 1fr)); gap: 14px; }
  .guild-card { display: flex; flex-direction: column; gap: 11px; transition: transform .15s, border-color .15s; }
  .guild-card:hover { transform: translateY(-2px); border-color: var(--border-gold); }
  .guild-head { display: flex; align-items: center; gap: 12px; }
  .guild-icon { width: 52px; height: 52px; border-radius: 15px; object-fit: cover; flex-shrink: 0; background: #10203a; border: 1.5px solid var(--border); display: grid; place-items: center; font-weight: 900; color: var(--gold-hi); }
  .guild-name { font-weight: 800; font-size: 15.5px; }
  .meta-list { background: rgba(4,9,20,.55); border: 1px solid var(--border); border-radius: 12px; padding: 9px 12px; font-size: 12px; color: var(--muted); display: grid; gap: 4px; }
  .meta-list b { color: var(--text); }
  .mono { font-family: 'Inter', monospace; direction: ltr; unicode-bidi: isolate; display: inline-block; }
  .pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 999px; }
  .pill-ok { background: rgba(52,211,153,.15); color: #86f5c9; border: 1px solid rgba(52,211,153,.35); }
  .pill-off { background: rgba(232,195,90,.13); color: var(--gold-hi); border: 1px solid var(--border-gold); }

  /* ── Editor & Forms ── */
  .editor-hero { position: relative; overflow: hidden; border-radius: 22px; border: 1px solid var(--border-gold); padding: 20px 22px; margin-bottom: 16px; background: var(--glass); display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  .editor-hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .26; z-index: 0; }
  .editor-hero-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(5,11,24,.9), rgba(5,11,24,.66)); z-index: 1; }
  .editor-hero > *:not(.editor-hero-bg):not(.editor-hero-scrim) { position: relative; z-index: 2; }
  .editor-id { display: flex; align-items: center; gap: 14px; }
  .editor-id h2 { margin: 0; font-size: 21px; font-weight: 900; }
  .editor-meta { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 5px; }
  .tabs { display: flex; gap: 6px; overflow-x: auto; padding: 6px; background: rgba(7,13,26,.78); border: 1px solid var(--border); border-radius: 999px; margin-bottom: 18px; backdrop-filter: blur(20px); }
  .tab-btn { border: 1px solid transparent; border-radius: 999px; padding: 9px 15px; background: transparent; color: var(--muted); font-family: inherit; font-weight: 800; font-size: 13px; cursor: pointer; white-space: nowrap; transition: .14s; }
  .tab-btn:hover { color: var(--text); background: rgba(255,255,255,.05); }
  .tab-btn.active { background: rgba(232,195,90,.18); color: var(--gold-hi); border-color: var(--border-gold); }
  .tab-pane { display: none; }
  .tab-pane.active { display: block; animation: rise .18s ease; }
  @keyframes rise { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
  .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .split { display: grid; grid-template-columns: 1.05fr .95fr; gap: 16px; align-items: start; }
  .sticky-col { position: sticky; top: 88px; }
  label.field { display: block; margin-bottom: 12px; }
  label.field > span { display: block; font-size: 12px; color: var(--muted); margin-bottom: 5px; font-weight: 700; }
  input[type="text"], input[type="number"], input[type="url"], input[type="search"], input[type="time"], select, textarea { width: 100%; padding: 9px 12px; border-radius: 11px; border: 1px solid rgba(255,255,255,.13); background: var(--input); color: var(--text); font-family: inherit; font-size: 13.5px; }
  textarea { resize: vertical; min-height: 76px; line-height: 1.6; }
  input:focus, select:focus, textarea:focus { outline: none; border-color: var(--gold); box-shadow: 0 0 0 3px rgba(232,195,90,.14); }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .color-row { display: flex; gap: 8px; align-items: center; }
  input[type="color"] { width: 48px; height: 39px; padding: 2px; border-radius: 9px; border: 1px solid var(--border); background: var(--input); cursor: pointer; flex-shrink: 0; }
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
  .chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,.14); background: rgba(4,9,20,.62); color: var(--text); cursor: pointer; font-family: inherit; font-size: 12px; font-weight: 700; }
  .chip.active { border-color: var(--gold); background: rgba(232,195,90,.2); color: var(--gold-hi); }
  .banner-gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin: 7px 0 12px; }
  .bg-tile { position: relative; border-radius: 11px; overflow: hidden; cursor: pointer; border: 2px solid rgba(255,255,255,.12); background: #0a1426; height: 64px; display: flex; align-items: flex-end; justify-content: center; padding: 4px; color: #fff; font-family: inherit; font-size: 11px; font-weight: 800; }
  .bg-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .8; }
  .bg-tile span { position: relative; z-index: 1; text-shadow: 0 2px 6px rgba(0,0,0,.95); }
  .bg-tile.active { border-color: var(--gold-hi); box-shadow: 0 0 14px rgba(232,195,90,.35); }
  .country-btn { width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 12px; background: var(--input); border: 1px solid rgba(255,255,255,.16); color: var(--text); font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
  .country-pop { display: none; margin-top: 8px; background: rgba(6,12,24,.97); border: 1px solid var(--border); border-radius: 14px; padding: 10px; }
  .country-pop.open { display: block; }
  .country-list { max-height: 230px; overflow-y: auto; margin-top: 8px; display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 6px; }
  .country-opt { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 10px; border: 1px solid transparent; background: rgba(255,255,255,.04); color: var(--text); font-family: inherit; font-size: 12.5px; cursor: pointer; text-align: right; }
  .country-opt.selected { background: rgba(52,211,153,.2); border-color: var(--emerald); }
  .countdown-card { background: linear-gradient(135deg, rgba(232,195,90,.16), rgba(9,17,32,.8)); border: 1px solid var(--border-gold); border-radius: 20px; padding: 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
  .countdown-clock { font-family: 'Inter', monospace; font-size: 34px; font-weight: 800; color: var(--gold-hi); direction: ltr; unicode-bidi: isolate; }
  .timings-bar { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
  .tbox { background: rgba(4,9,20,.65); border: 1px solid var(--border); border-radius: 13px; padding: 12px 6px; text-align: center; }
  .tbox.next { border-color: var(--gold-hi); background: rgba(232,195,90,.14); }
  .tbox .name { font-size: 11.5px; color: var(--muted); font-weight: 700; }
  .tbox .val { font-family: 'Inter', monospace; font-size: 15.5px; font-weight: 800; color: var(--gold-hi); margin-top: 3px; }
  .offset-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .offset-cell { text-align: center; background: rgba(4,9,20,.6); border: 1px solid var(--border); border-radius: 11px; padding: 8px 6px; }
  .offset-cell span { display: block; font-size: 11.5px; color: var(--muted); font-weight: 700; margin-bottom: 5px; }
  .offset-cell input { text-align: center; padding: 5px; font-weight: 800; }
  .occ-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
  .occ-card { background: rgba(4,9,20,.58); border: 1px solid var(--border); border-radius: 14px; padding: 12px 14px; }
  .occ-card b { display: block; color: var(--gold-hi); font-size: 14px; }
  .occ-card small { color: var(--muted); font-size: 12px; }
  .copy-row { display: flex; gap: 8px; align-items: center; background: var(--input); border: 1px solid rgba(255,255,255,.12); border-radius: 12px; padding: 5px 7px 5px 12px; margin-bottom: 10px; }
  .copy-row code { flex: 1; font-size: 12px; color: var(--gold-hi); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; text-align: left; }
  .cmd-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .cmd-table td { padding: 8px 6px; border-bottom: 1px solid rgba(255,255,255,.07); }
  .cmd-table tr:last-child td { border-bottom: 0; }
  code.inline { background: rgba(0,0,0,.45); padding: 2px 7px; border-radius: 6px; color: var(--gold-hi); font-size: 12px; direction: ltr; unicode-bidi: isolate; display: inline-block; }
  .sticky-actions { position: sticky; bottom: 14px; z-index: 50; margin-top: 20px; background: rgba(6,12,24,.94); border: 1px solid var(--border-gold); border-radius: 999px; padding: 10px 18px; backdrop-filter: blur(22px); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .dirty-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--emerald); display: inline-block; }
  .dirty-dot.unsaved { background: var(--gold-hi); }
  .toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); padding: 11px 22px; border-radius: 999px; font-weight: 800; font-size: 13px; z-index: 999; display: none; box-shadow: 0 14px 36px rgba(0,0,0,.5); }
  .toast.ok { background: #0f5139; color: #eafff5; border: 1px solid var(--emerald); }
  .toast.err { background: #641919; color: #ffecec; border: 1px solid var(--danger); }
  footer.credit { margin-top: 20px; padding: 16px; text-align: center; border-top: 1px solid var(--border); color: var(--muted); font-size: 12.5px; background: rgba(4,9,20,.78); display: flex; align-items: center; justify-content: center; gap: 10px; }
  footer.credit img { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; }
  footer.credit strong { color: var(--gold-hi); font-family: 'Inter', sans-serif; }

  @media (max-width: 960px) {
    .demo-grid, .split, .grid-2 { grid-template-columns: 1fr; }
    .feature-grid { grid-template-columns: repeat(2, 1fr); }
    .stats-row { grid-template-columns: repeat(2, 1fr); }
    .stat:nth-child(2) { border-left: 0; }
    .stat:nth-child(1), .stat:nth-child(2) { border-bottom: 1px solid var(--border); }
    .sticky-col { position: static; }
    .timings-bar { grid-template-columns: repeat(3, 1fr); }
    .banner-gallery { grid-template-columns: repeat(2, 1fr); }
    header.topbar, .tabs, .sticky-actions { border-radius: 20px; }
  }
  @media (max-width: 600px) {
    .row2, .feature-grid { grid-template-columns: 1fr; }
    .prayer-tiles { grid-template-columns: repeat(2, 1fr); }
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
      <div class="brand-txt"><strong>${APP_NAME}</strong><small><span class="live-dot"></span> ${CREDIT_TEXT}</small></div>
    </a>
    <div id="topActions" class="top-actions"></div>
  </header>
  <main id="app"></main>
</div>
<footer class="credit">
  <img src="/assets/logo.jpg" alt=""><span>${APP_NAME}</span><span>•</span><a href="/terms" style="color:var(--muted);text-decoration:none;">الشروط</a><span>•</span><a href="/privacy" style="color:var(--muted);text-decoration:none;">الخصوصية</a><span>•</span><strong>${CREDIT_TEXT}</strong>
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
function renderBioWithLinks(target, text) {
  target.innerHTML = '';
  const parts = String(text || '').split(/(https?:\\/\\/[^\\s]+)/g);
  parts.forEach((part) => {
    if (/^https?:\\/\\//.test(part)) {
      target.appendChild(el('a', { href: part, target: '_blank', rel: 'noopener noreferrer', text: part }));
    } else {
      target.appendChild(document.createTextNode(part));
    }
  });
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
  return '/assets/' + (CFG.themes[prayerKey] || CFG.themes.Isha).banner;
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
  b.appendChild(el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: '🔗 مشاركة', onclick: () => copyText(CFG.baseUrl, 'تم نسخ الرابط!') }));
  if (CFG.inviteUrl) b.appendChild(el('a', { class: 'btn btn-primary btn-sm', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ إضافة البوت' }));
  if (ME) {
    b.appendChild(el('div', { class: 'user-chip' }, [
      ME.avatarUrl ? el('img', { class: 'avatar', src: ME.avatarUrl, alt: '' }) : null,
      el('span', { text: ME.username }),
      ME.isBotOwner ? el('span', { class: 'owner-pill', text: '👑 المالك' }) : null,
    ]));
    b.appendChild(el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: 'خروج', onclick: async () => { await api('/logout', { method: 'POST' }).catch(() => {}); location.href = '/'; } }));
  } else if (CFG.configured) {
    b.appendChild(el('a', { class: 'btn btn-gold btn-sm', href: '/login', text: '🔐 دخول' }));
  }
}

/* ── Flagship Landing Page ── */
function renderLanding() {
  const app = document.getElementById('app'); app.innerHTML = '';
  const actions = [];
  if (CFG.configured) actions.push(el('a', { class: 'btn btn-gold', href: '/login', text: '🔐 تسجيل الدخول والتحكم' }));
  if (CFG.inviteUrl) actions.push(el('a', { class: 'btn btn-primary', href: CFG.inviteUrl, target: '_blank', rel: 'noopener noreferrer', text: '➕ إضافة البوت لسيرفرك' }));
  actions.push(el('button', { type: 'button', class: 'btn btn-glass', text: '📋 نسخ الرابط', onclick: () => copyText(CFG.baseUrl) }));

  app.appendChild(el('section', { class: 'hero' }, [
    el('div', { class: 'hero-logo-wrap' }, [el('img', { class: 'hero-logo', src: CFG.logoUrl, alt: CFG.appName })]),
    el('div', { class: 'badge' }, [el('span', { class: 'live-dot' }), el('span', { text: CFG.appName + ' • ' + CFG.credit })]),
    el('h1', {}, ['بوت الصلاة ', el('span', { text: 'الاحترافي على Discord' })]),
    el('p', { text: 'مواقيت الصلاة لـ 220+ دولة، 5 ثيمات مساجد متجددة، رمضان والأعياد، أذان صوتي، وتحكم كامل من داخل دسكورد أو المتصفح.' }),
    el('div', { class: 'hero-actions' }, actions),
  ]));

  app.appendChild(el('div', { class: 'stats-row' }, [
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: String(CFG.guildCount || 0) }), el('div', { class: 'lbl', text: 'سيرفر نشط الآن' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: CFG.countries.length + '+' }), el('div', { class: 'lbl', text: 'دولة ومنطقة' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: '25' }), el('div', { class: 'lbl', text: 'أمر Slash كامل' })]),
    el('div', { class: 'stat' }, [el('div', { class: 'num', text: '24/7' }), el('div', { class: 'lbl', text: 'تجديد يومي تلقائي' })]),
  ]));

  // Dual Interactive Preview (Embed vs Clean Custom Bot Profile without "Watching")
  let demoKey = 'Fajr', demoBanner = 'auto', pvMode = 'embed';
  const demoTimes = { Fajr: '05:32', Dhuhr: '12:24', Asr: '15:28', Maghrib: '17:48', Isha: '19:08' };
  const rightStage = el('div');

  function drawStage() {
    rightStage.innerHTML = '';
    if (pvMode === 'profile') {
      const bp = CFG.botProfile || {};
      const bioEl = el('div', { class: 'pc-bio' });
      renderBioWithLinks(bioEl, bp.description || CFG.baseUrl);
      const stRaw = (bp.statusLines && bp.statusLines[0]) || '🕌 /panel • مواقيت الصلاة والأذكار';
      const stText = stRaw.replace(/\\{guilds\\}/g, String(CFG.guildCount || 0)).replace(/\\{host\\}/g, CFG.baseUrl.replace(/^https?:\\/\\//i, '')).replace(/\\{url\\}/g, CFG.baseUrl);
      rightStage.appendChild(el('div', { class: 'pc', style: 'height:100%;' }, [
        el('div', { class: 'pc-banner' }, [el('img', { src: CFG.bannerTwilight, alt: '' })]),
        el('div', { class: 'pc-body' }, [
          el('div', { class: 'pc-av-wrap' }, [el('img', { class: 'pc-avatar', src: CFG.logoUrl, alt: '' }), el('span', { class: 'pc-status-dot' })]),
          el('div', { class: 'pc-status-bubble', text: stText }),
          el('div', { class: 'pc-name' }, [el('span', { text: CFG.botName }), el('span', { class: 'dc-app', text: 'APP' })]),
          el('div', { class: 'pc-section' }, [
            el('h4', { text: 'About Me • الوصف' }),
            bioEl,
            el('div', { class: 'pc-tags' }, (bp.tags || ['prayer', 'islamic', 'adhkar', 'ramadan']).map((t) => el('span', { class: 'pc-tag', text: '#' + t }))),
          ]),
        ]),
      ]));
      return;
    }

    const isRam = demoBanner === 'ramadan';
    const p = CFG.prayers.find((x) => x.key === demoKey) || CFG.prayers[0];
    const n = CFG.prayers[(CFG.prayers.indexOf(p) + 1) % CFG.prayers.length];
    const th = CFG.themes[p.key] || CFG.themes.Isha;
    const dcEmbed = el('div', { class: 'dc-embed', style: 'border-right-color:' + (isRam ? '#e8c35a' : th.color) }, [
      el('div', { class: 'dc-author' }, [flagEl('AE'), el('span', { text: isRam ? 'رمضان • دبي، الإمارات' : 'دبي، الإمارات' })]),
      el('div', { class: 'dc-top' }, [
        el('div', { style: 'flex:1;' }, [
          el('div', { class: 'dc-title', text: isRam ? '🌙 حان وقت الإفطار — المغرب' : ('✦ صلاة ' + p.ar + ' ' + p.emoji + ' ✦') }),
          el('div', { class: 'dc-desc', text: isRam ? 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ العُرُوقُ 🤲' : th.quoteAr }),
          el('div', { class: 'dc-fields' }, [
            el('div', {}, [el('div', { class: 'dc-fn', text: p.emoji + ' الآن • ' + p.ar }), el('div', { class: 'dc-fv', text: demoTimes[p.key] })]),
            el('div', {}, [el('div', { class: 'dc-fn', text: n.emoji + ' القادمة • ' + n.ar }), el('div', { class: 'dc-fv' }, [demoTimes[n.key], el('small', { text: 'عداد حي' })])]),
          ]),
        ]),
        el('img', { class: 'dc-thumb', src: CFG.logoUrl, alt: '' }),
      ]),
      el('img', { class: 'dc-img', src: isRam ? CFG.bannerRamadan : ('/assets/' + th.banner), alt: '' }),
      el('div', { class: 'dc-footer' }, [flagEl('AE'), el('span', { text: 'دبي، الإمارات • ' + CFG.credit })]),
    ]);
    rightStage.appendChild(el('div', { class: 'dc-box' }, [
      el('div', { class: 'dc-head' }, [
        el('img', { class: 'dc-avatar', src: CFG.logoUrl, alt: '' }),
        el('div', { class: 'dc-head-meta' }, [el('span', { class: 'dc-name', text: CFG.botName }), el('span', { class: 'dc-app', text: 'APP' }), el('span', { class: 'dc-time', text: 'اليوم' })]),
      ]),
      el('div', { class: 'dc-mention', text: '@everyone' }),
      dcEmbed,
      el('div', { class: 'dc-btn-row' }, [el('a', { class: 'dc-btn', href: CFG.configured ? '/login' : CFG.baseUrl, text: '⚙️ تعديل البوت' })]),
    ]));
  }

  const segTabs = el('div', { class: 'seg-tabs' });
  [['embed', '🎨 معاينة الأذان'], ['profile', '🤖 بروفايل البوت']].forEach(([m, lbl]) => {
    const b = el('button', { type: 'button', class: 'seg-btn' + (m === pvMode ? ' active' : ''), text: lbl });
    b.addEventListener('click', () => { pvMode = m; segTabs.querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active'); drawStage(); });
    segTabs.appendChild(b);
  });

  const pTiles = el('div', { class: 'prayer-tiles' });
  [
    ['Fajr', '🌅 الفجر', CFG.bannerDawn, 'auto'],
    ['Dhuhr', '☀️ الظهر', CFG.bannerDay, 'auto'],
    ['Asr', '🌤️ العصر', CFG.bannerAsr, 'auto'],
    ['Maghrib', '🌇 المغرب', CFG.bannerMaghrib, 'auto'],
    ['Isha', '🌃 العشاء', CFG.bannerTwilight, 'auto'],
    ['Maghrib', '🌙 رمضان', CFG.bannerRamadan, 'ramadan'],
  ].forEach(([k, lbl, src, bn], i) => {
    const tile = el('button', { type: 'button', class: 'p-tile' + (i === 0 ? ' active' : '') }, [el('img', { src, alt: '' }), el('span', { text: lbl })]);
    tile.addEventListener('click', () => {
      demoKey = k; demoBanner = bn; pvMode = 'embed';
      segTabs.querySelectorAll('.seg-btn').forEach((x, idx) => x.classList.toggle('active', idx === 0));
      pTiles.querySelectorAll('.p-tile').forEach((x) => x.classList.remove('active'));
      tile.classList.add('active'); drawStage();
    });
    pTiles.appendChild(tile);
  });
  drawStage();

  app.appendChild(el('section', { class: 'demo-grid' }, [
    el('div', { class: 'card', style: 'display:flex;flex-direction:column;justify-content:space-between;' }, [
      el('div', {}, [
        el('h3', { text: '✨ استعراض مباشر' }),
        segTabs,
        el('small', { style: 'color:var(--muted);font-weight:700;display:block;', text: 'اختر صورة الصلاة لتتبدّل الخلفية واللون فوراً:' }),
        pTiles,
      ]),
      el('div', {}, [
        el('small', { style: 'color:var(--muted);font-weight:700;display:block;margin-bottom:6px;', text: 'الرابط المباشر الموجود داخل وصف البوت:' }),
        makeCopyRow(CFG.baseUrl, 'تم نسخ الرابط!'),
      ]),
    ]),
    rightStage,
  ]));

  app.appendChild(el('section', { class: 'feature-grid' }, [
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🎛️' }), el('strong', { text: '/panel من 3 صفحات' }), el('small', { text: 'تحكم بكل شيء داخل دسكورد بالأزرار والقوائم دون فتح المتصفح.' })]),
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🌍' }), el('strong', { text: '220+ دولة ومنطقة' }), el('small', { text: 'جميع إمارات الإمارات ومناطق السعودية وقطر والعالم بتوقيت يومي دقيق.' })]),
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🌙' }), el('strong', { text: 'رمضان والأعياد' }), el('small', { text: 'إمساك، سحور، إفطار، تهاني العيدين، عرفة، عاشوراء، والأيام البيض.' })]),
    el('div', { class: 'feat' }, [el('div', { class: 'feat-ico', text: '🔊' }), el('strong', { text: 'صوت وساعة توقيت' }), el('small', { text: 'أذان صوتي بالروم وقناة صوتية يتغير اسمها تلقائياً بوقت الصلاة.' })]),
  ]));
}

/* ── Server List + Owner Global Bot Studio ── */
function renderGuildList() {
  const app = document.getElementById('app'); app.innerHTML = '';

  if (ME.isBotOwner && Array.isArray(ME.ownerServers)) {
    const bc = { ...(ME.botConfig || CFG.botProfile) };
    const descInp = el('textarea', { maxlength: '400', style: 'min-height:110px;' });
    descInp.value = bc.description || '';
    const descCount = el('small', { style: 'color:var(--muted);' });
    const updCount = () => { descCount.textContent = descInp.value.length + ' / 400'; };
    descInp.addEventListener('input', updCount); updCount();

    const stTypeSel = el('select');
    [['custom', '✨ مخصص (بدون Watching)'], ['playing', 'Playing'], ['listening', 'Listening'], ['competing', 'Competing']].forEach(([v, t]) => {
      const o = el('option', { value: v, text: t }); if (v === (bc.statusType || 'custom')) o.selected = true; stTypeSel.appendChild(o);
    });
    const onlineSel = el('select');
    [['online', '🟢 متصل (Online)'], ['idle', '🌙 خامل (Idle)'], ['dnd', '⛔ لا تزعج (DND)']].forEach(([v, t]) => {
      const o = el('option', { value: v, text: t }); if (v === (bc.onlineStatus || 'online')) o.selected = true; onlineSel.appendChild(o);
    });
    const linesInp = el('textarea', { style: 'min-height:92px;', placeholder: 'سطر لكل حالة ({guilds} = عدد السيرفرات، {host} = رابط الموقع)' });
    linesInp.value = (bc.statusLines || []).join('\\n');

    const saveBotBtn = el('button', {
      type: 'button', class: 'btn btn-gold btn-sm', text: '💾 حفظ وتطبيق على Discord فوراً',
      onclick: async () => {
        saveBotBtn.disabled = true;
        try {
          const r = await api('/api/owner/bot-config', {
            method: 'POST',
            body: JSON.stringify({
              description: descInp.value,
              statusType: stTypeSel.value,
              onlineStatus: onlineSel.value,
              statusLines: linesInp.value.split('\\n').map((x) => x.trim()).filter(Boolean),
            }),
          });
          ME.botConfig = r.botConfig;
          toast('✅ تم تحديث الوصف والحالة المخصصة على Discord!');
        } catch (e) { toast('❌ ' + e.message, true); }
        finally { saveBotBtn.disabled = false; }
      },
    });

    app.appendChild(el('div', { class: 'card', style: 'margin-bottom:18px;border-color:var(--border-gold);' }, [
      el('h3', {}, ['👑 إعدادات البوت العامة (About Me والحالة بدون Watching)', el('span', { class: 'sub', text: 'تظهر لك وحدك فقط كمطور البوت' })]),
      el('div', { class: 'grid-2' }, [
        el('div', {}, [
          el('label', { class: 'field' }, [el('span', {}, ['وصف البوت (About Me — ضع فيه رابط الموقع ليصبح قابلاً للنقر) ', descCount]), descInp]),
        ]),
        el('div', {}, [
          el('div', { class: 'row2' }, [
            el('label', { class: 'field' }, [el('span', { text: 'نوع الحالة' }), stTypeSel]),
            el('label', { class: 'field' }, [el('span', { text: 'الاتصال' }), onlineSel]),
          ]),
          el('label', { class: 'field' }, [el('span', { text: 'نصوص الحالة المتبدلة (سطر لكل حالة)' }), linesInp]),
        ]),
      ]),
      el('div', { style: 'display:flex;justify-content:flex-end;' }, [saveBotBtn]),
    ]));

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
          el('div', { class: 'guild-head' }, [iconNode, el('div', { style: 'min-width:0;flex:1;' }, [el('div', { class: 'guild-name', text: g.name }), el('span', { class: 'pill ' + (g.configured ? 'pill-ok' : 'pill-off'), text: g.configured ? '● مفعّل' : '○ بدون قناة' })])]),
          el('div', { class: 'meta-list' }, [
            el('div', {}, ['🆔 ', el('b', { class: 'mono', text: g.id })]),
            el('div', {}, ['👑 المالك: ', el('b', { text: g.ownerName || '—' }), ' ', el('span', { class: 'mono', style: 'font-size:11px;', text: g.ownerId ? '(' + g.ownerId + ')' : '' })]),
            el('div', {}, ['👥 ', el('b', { text: String(g.memberCount ?? '—') }), ' • ', flagEl(g.country), ' ', el('b', { text: cityAr(g.country, g.city) }), ' • ', el('b', { text: g.channelName ? '#' + g.channelName : '—' })]),
          ]),
          el('div', { style: 'display:flex;gap:7px;' }, [
            el('a', { class: 'btn btn-gold btn-sm', style: 'flex:1;', href: '/server/' + g.id, text: '⚙️ تحكم' }),
            el('button', { type: 'button', class: 'btn btn-glass btn-sm', text: 'ID', onclick: () => copyText(g.id) }),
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
      el('div', {}, [el('h2', { text: '👑 جميع سيرفرات البوت' }), el('small', { text: 'تظهر لك وحدك فقط.' })]),
      el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;' }, [fRow, search]),
    ]));
    app.appendChild(grid);

    if (Array.isArray(ME.recentLogs) && ME.recentLogs.length) {
      app.appendChild(el('div', { class: 'card', style: 'margin-top:16px;' }, [
        el('h3', { text: '📜 آخر التنبيهات المرسلة' }),
        el('table', { class: 'cmd-table' }, ME.recentLogs.slice(0, 10).map((lg) => el('tr', {}, [
          el('td', { text: lg.ok ? '✅' : '❌' }),
          el('td', { style: 'font-weight:700;', text: lg.guild }),
          el('td', { text: lg.event }),
          el('td', { style: 'color:var(--muted);direction:ltr;text-align:left;', text: new Date(lg.at).toLocaleTimeString('en-GB') }),
        ]))),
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

/* ── Server Studio Editor (7 Tabs) ── */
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

    const col = s.autoPrayerTheme !== false ? th.color : (/^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#e8c35a');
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
    locMeta.innerHTML = ''; if (cObj) locMeta.appendChild(flagEl(cObj.code));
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
  function drawCBtn() { const c = findCountry(s.country); cBtn.innerHTML = ''; cBtn.appendChild(el('span', { style: 'display:inline-flex;align-items:center;gap:8px;' }, [c ? flagEl(c.code) : null, el('span', { text: c ? (c.ar + ' (' + c.en + ')') : s.country })])); cBtn.appendChild(el('span', { style: 'color:var(--muted);font-size:12px;', text: '▾' })); }
  function drawCities() { cityChips.innerHTML = ''; const c = findCountry(s.country); if (!c) return; c.cities.forEach((ct) => { const b = el('button', { type: 'button', class: 'chip' + (s.city.toLowerCase() === ct.en.toLowerCase() ? ' active' : ''), text: ct.ar }); b.addEventListener('click', () => { s.city = ct.en; cityInput.value = ct.en; drawCities(); liveFetch(); markDirty(); }); cityChips.appendChild(b); }); }
  function drawCList() { const q = cSearch.value.trim().toLowerCase(); cList.innerHTML = ''; CFG.countries.filter((c) => !q || c.ar.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.cities.some((x) => x.ar.includes(q) || x.en.toLowerCase().includes(q))).forEach((c) => { const b = el('button', { type: 'button', class: 'country-opt' + (c.code === s.country ? ' selected' : '') }, [flagEl(c.code), el('span', { text: c.ar })]); b.addEventListener('click', () => { s.country = c.code; s.city = c.city; s.method = c.method; cityInput.value = c.city; methodSelect.value = c.method; cPop.classList.remove('open'); drawCBtn(); drawCities(); liveFetch(); markDirty(); }); cList.appendChild(b); }); }
  cBtn.addEventListener('click', () => { cPop.classList.toggle('open'); if (cPop.classList.contains('open')) { drawCList(); cSearch.focus(); } });
  cSearch.addEventListener('input', drawCList); cPop.appendChild(cSearch); cPop.appendChild(cList);
  drawCBtn(); drawCities();

  const pChips = el('div', { class: 'chip-row' });
  CFG.prayers.forEach((p) => { const b = el('button', { type: 'button', class: 'chip' + (s.prayers.includes(p.key) ? ' active' : ''), text: p.emoji + ' ' + p.ar }); b.addEventListener('click', () => { if (s.prayers.includes(p.key)) { s.prayers = s.prayers.filter((x) => x !== p.key); b.classList.remove('active'); } else { s.prayers.push(p.key); b.classList.add('active'); } markDirty(); }); pChips.appendChild(b); });
  const offGrid = el('div', { class: 'offset-grid' });
  CFG.prayers.forEach((p) => { const inp = el('input', { type: 'number', min: '-30', max: '30', value: String(s.offsets[p.key] || 0) }); inp.addEventListener('input', () => { s.offsets[p.key] = Math.max(-30, Math.min(30, Math.round(Number(inp.value) || 0))); markDirty(); }); offGrid.appendChild(el('div', { class: 'offset-cell' }, [el('span', { text: p.ar }), inp])); });

  panes.location.appendChild(el('div', { class: 'card', style: 'margin-bottom:14px;' }, [el('h3', { text: '🌍 الدولة والإمارة / المنطقة' }), el('div', { style: 'margin-bottom:10px;' }, [cBtn, cPop]), cityChips, el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'المدينة بالإنجليزي' }), cityInput]), el('label', { class: 'field' }, [el('span', { text: 'طريقة الحساب' }), methodSelect])]), locBar, locMeta]));
  panes.location.appendChild(el('div', { class: 'grid-2' }, [el('div', { class: 'card' }, [el('h3', { text: '📢 القناة والمنشن' }), el('label', { class: 'field' }, [el('span', { text: 'القناة' }), chSelect]), el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'المنشن' }), mentionSelect]), el('label', { class: 'field' }, [el('span', { text: 'اللغة' }), langSelect])]), el('label', { class: 'field' }, [el('span', { text: 'المذهب' }), schoolSelect])]), el('div', { class: 'card' }, [el('h3', { text: '🕌 الصلوات وتعديل الدقائق' }), pChips, offGrid])]));

  /* ── Ramadan, Eid & Islamic Year ── */
  const suhoorInp = el('input', { type: 'number', min: '5', max: '90', value: String(s.suhoorMinutes || 30) }); suhoorInp.addEventListener('input', () => { s.suhoorMinutes = Number(suhoorInp.value); markDirty(); });
  const dailyTime = el('input', { type: 'time', value: s.dailyScheduleTime || '00:05' }); dailyTime.addEventListener('input', () => { s.dailyScheduleTime = dailyTime.value; markDirty(); });
  const preMin = el('input', { type: 'number', min: '1', max: '60', value: String(s.preMinutes || 10) }); preMin.addEventListener('input', () => { s.preMinutes = Number(preMin.value); markDirty(); });
  panes.ramadan.appendChild(el('div', { class: 'card', style: 'margin-bottom:14px;' }, [el('h3', {}, ['🗓️ المناسبات القادمة', el('span', { class: 'sub', text: liveHijri?.formattedAr || '' })]), occGrid]));
  panes.ramadan.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [el('h3', { text: '🌙 رمضان والصيام' }), makeToggle('وضع رمضان التلقائي', 'الإمساك + السحور + دعاء الإفطار', s.ramadanMode !== false, (v) => { s.ramadanMode = v; markDirty(); }), makeToggle('تهاني الأعياد والمناسبات', 'رمضان، العيدين، عرفة، عاشوراء', s.autoOccasions !== false, (v) => { s.autoOccasions = v; markDirty(); }), makeToggle('الأيام البيض (13-14-15)', '', Boolean(s.whiteDaysReminder), (v) => { s.whiteDaysReminder = v; markDirty(); }), makeToggle('صيام الإثنين والخميس', '', Boolean(s.monThuFasting), (v) => { s.monThuFasting = v; markDirty(); }), el('label', { class: 'field', style: 'margin-top:10px;' }, [el('span', { text: 'تذكير السحور قبل الفجر (د)' }), suhoorInp])]),
    el('div', { class: 'card' }, [el('h3', { text: '⏰ التذكيرات والأذكار' }), makeToggle('تذكير قبل الأذان', '', s.preReminder, (v) => { s.preReminder = v; markDirty(); }), makeToggle('أذكار ما بعد الصلاة', '', s.afterPrayer, (v) => { s.afterPrayer = v; markDirty(); }), makeToggle('أذكار الصباح والمساء', '', s.morning, (v) => { s.morning = v; s.evening = v; markDirty(); }), makeToggle('سورة الكهف الجمعة', '', s.fridayKahf !== false, (v) => { s.fridayKahf = v; markDirty(); }), makeToggle('الجدول اليومي التلقائي', '', Boolean(s.dailySchedule), (v) => { s.dailySchedule = v; markDirty(); }), el('div', { class: 'row2', style: 'margin-top:10px;' }, [el('label', { class: 'field' }, [el('span', { text: 'قبل الأذان (د)' }), preMin]), el('label', { class: 'field' }, [el('span', { text: 'وقت الجدول اليومي' }), dailyTime])])]),
  ]));

  /* ── Voice Adhan & Clock ── */
  const vcSelect = el('select'); vcSelect.appendChild(el('option', { value: '', text: '— بدون روم صوتي —' }));
  (data.voiceChannels || []).forEach((c) => { const o = el('option', { value: c.id, text: '🔊 ' + c.name }); if (c.id === s.voiceChannelId) o.selected = true; vcSelect.appendChild(o); });
  vcSelect.addEventListener('change', () => { s.voiceChannelId = vcSelect.value; markDirty(); });
  const scSelect = el('select'); scSelect.appendChild(el('option', { value: '', text: '— بدون ساعة توقيت —' }));
  (data.voiceChannels || []).forEach((c) => { const o = el('option', { value: c.id, text: '🕒 ' + c.name }); if (c.id === s.statusChannelId) o.selected = true; scSelect.appendChild(o); });
  scSelect.addEventListener('change', () => { s.statusChannelId = scSelect.value; markDirty(); });
  panes.voice.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [el('h3', { text: '🔊 الأذان الصوتي بالروم' }), makeToggle('تشغيل تلقائي وقت الأذان', data.voiceAvailable ? 'جاهز' : 'أعد النشر لتثبيت الصوت', Boolean(s.voiceAdhan), (v) => { s.voiceAdhan = v; markDirty(); }), makeToggle('إرفاق adhan.mp3', '', s.adhanAudio !== false, (v) => { s.adhanAudio = v; markDirty(); }), el('label', { class: 'field' }, [el('span', { text: 'الروم الصوتي' }), vcSelect]), el('div', { class: 'meta-list' }, [el('div', {}, ['مكتبة الصوت: ', el('b', { text: data.voiceAvailable ? 'متاحة ✅' : 'غير مثبتة' })]), el('div', {}, ['adhan.mp3: ', el('b', { text: data.hasAudioFile ? 'موجود ✅' : 'مفقود' })])])]),
    el('div', { class: 'card' }, [el('h3', { text: '🕒 ساعة التوقيت الحية' }), el('small', { style: 'color:var(--muted);display:block;margin-bottom:12px;', text: 'يتحدث اسم الروم الصوتي تلقائياً بالصلاة القادمة والوقت.' }), el('label', { class: 'field' }, [el('span', { text: 'قناة التوقيت' }), scSelect])]),
  ]));

  /* ── Embed Designer ── */
  const styleChips = el('div', { class: 'chip-row' });
  [['luxury', '✨ فاخر'], ['detailed', '📅 مفصّل'], ['minimal', '💎 مختصر'], ['classic', '🕰️ كلاسيكي']].forEach(([v, l]) => {
    const b = el('button', { type: 'button', class: 'chip' + ((s.embedStyle || 'luxury') === v ? ' active' : ''), text: l });
    b.addEventListener('click', () => { s.embedStyle = v; styleChips.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); updatePreviews(); }); styleChips.appendChild(b);
  });
  const banGal = el('div', { class: 'banner-gallery' });
  const imgInput = el('input', { type: 'url', value: s.imageUrl || '', placeholder: 'https://...' });
  const imgWrap = el('label', { class: 'field', style: s.embedBannerMode === 'custom' ? '' : 'display:none;' }, [el('span', { text: 'رابط الصورة' }), imgInput]);
  imgInput.addEventListener('input', () => { s.imageUrl = imgInput.value.trim(); updatePreviews(); });
  [['auto', '🔄 تلقائي (5)', CFG.bannerDawn], ['ramadan', '🌙 رمضان', CFG.bannerRamadan], ['dawn', '🌅 الفجر', CFG.bannerDawn], ['day', '☀️ الظهر', CFG.bannerDay], ['asr', '🌤️ العصر', CFG.bannerAsr], ['maghrib', '🌇 المغرب', CFG.bannerMaghrib], ['twilight', '🌃 العشاء', CFG.bannerTwilight], ['none', '🚫 بدون', '']].forEach(([mode, lbl, src]) => {
    const t = el('button', { type: 'button', class: 'bg-tile' + ((s.embedBannerMode || 'auto') === mode ? ' active' : '') }, [src ? el('img', { src, alt: '' }) : null, el('span', { text: lbl })]);
    t.addEventListener('click', () => { s.embedBannerMode = mode; banGal.querySelectorAll('.bg-tile').forEach((x) => x.classList.remove('active')); t.classList.add('active'); imgWrap.style.display = mode === 'custom' ? 'block' : 'none'; updatePreviews(); }); banGal.appendChild(t);
  });
  const banCustomBtn = el('button', { type: 'button', class: 'chip', text: '🔗 رابط صورة مخصصة' });
  banCustomBtn.addEventListener('click', () => { s.embedBannerMode = 'custom'; banGal.querySelectorAll('.bg-tile').forEach((x) => x.classList.remove('active')); imgWrap.style.display = 'block'; updatePreviews(); });
  const colorPicker = el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(s.embedColor) ? s.embedColor : '#e8c35a' });
  const colorText = el('input', { type: 'text', value: s.embedColor || '#e8c35a', maxlength: '7' });
  colorPicker.addEventListener('input', () => { s.autoPrayerTheme = false; s.embedColor = colorPicker.value; colorText.value = colorPicker.value; updatePreviews(); });
  colorText.addEventListener('input', () => { s.autoPrayerTheme = false; s.embedColor = colorText.value.trim(); if (/^#[0-9a-f]{6}$/i.test(s.embedColor)) colorPicker.value = s.embedColor; updatePreviews(); });
  const titleInput = el('input', { type: 'text', value: s.adhanTitle || '' }); titleInput.addEventListener('input', () => { s.adhanTitle = titleInput.value; updatePreviews(); });
  const msgInput = el('textarea', { placeholder: 'اختياري...' }); msgInput.value = s.customMessage || ''; msgInput.addEventListener('input', () => { s.customMessage = msgInput.value; updatePreviews(); });
  const footerInput = el('input', { type: 'text', value: s.embedFooter || '', placeholder: CFG.credit }); footerInput.addEventListener('input', () => { s.embedFooter = footerInput.value; updatePreviews(); });
  const thumbSelect = el('select'); [['logo', 'الشعار'], ['server', 'أيقونة السيرفر'], ['custom', 'رابط'], ['none', 'بدون']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === (s.thumbnailMode || 'logo')) o.selected = true; thumbSelect.appendChild(o); });
  thumbSelect.addEventListener('change', () => { s.thumbnailMode = thumbSelect.value; updatePreviews(); });
  const pvRow = el('div', { class: 'chip-row' });
  CFG.prayers.forEach((p, i) => { const b = el('button', { type: 'button', class: 'chip' + (i === 0 ? ' active' : ''), text: p.emoji + ' ' + p.ar }); b.addEventListener('click', () => { pvKey = p.key; pvRow.querySelectorAll('.chip').forEach((x) => x.classList.remove('active')); b.classList.add('active'); updatePreviews(); }); pvRow.appendChild(b); });

  panes.embed.appendChild(el('div', { class: 'split' }, [
    el('div', { class: 'card' }, [el('h3', { text: '🎨 تصميم الإيمبد' }), styleChips, banGal, banCustomBtn, imgWrap, makeToggle('لون وصورة مختلفة لكل صلاة', '', s.autoPrayerTheme !== false, (v) => { s.autoPrayerTheme = v; updatePreviews(); }), el('label', { class: 'field' }, [el('span', { text: 'لون ثابت' }), el('div', { class: 'color-row' }, [colorPicker, colorText])]), el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'العنوان' }), titleInput]), el('label', { class: 'field' }, [el('span', { text: 'الصورة المصغّرة' }), thumbSelect])]), el('label', { class: 'field' }, [el('span', { text: 'رسالة إضافية' }), msgInput]), el('label', { class: 'field' }, [el('span', { text: 'التذييل' }), footerInput]), makeToggle('الهجري', '', s.showHijriDate !== false, (v) => { s.showHijriDate = v; updatePreviews(); }), makeToggle('الشروق', '', Boolean(s.showSunrise), (v) => { s.showSunrise = v; updatePreviews(); }), makeToggle('زر الموقع', '', s.showDashboardButton !== false, (v) => { s.showDashboardButton = v; updatePreviews(); })]),
    el('div', { class: 'sticky-col' }, [el('div', { class: 'card' }, [el('h3', { text: '👁️ معاينة حية' }), pvRow, el('div', { class: 'dc-box' }, [el('div', { class: 'dc-head' }, [dcAvatar, el('div', { class: 'dc-head-meta' }, [dcName, el('span', { class: 'dc-app', text: 'APP' })])]), dcMention, dcEmbed, dcBtnRow])])]),
  ]));

  /* ── Profile ── */
  const nickInp = el('input', { type: 'text', maxlength: '32', value: s.botNickname || '', placeholder: 'الاسم الافتراضي' }); nickInp.addEventListener('input', () => { s.botNickname = nickInp.value; updatePreviews(); });
  const bioInp = el('textarea', { maxlength: '190', placeholder: 'نبذة البوت...' }); bioInp.value = s.botBio || ''; bioInp.addEventListener('input', () => { s.botBio = bioInp.value; updatePreviews(); });
  const avSel = el('select'); [['server', 'أيقونة السيرفر'], ['logo', 'شعار البوت'], ['custom', 'رابط'], ['default', 'الافتراضي']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.avatarMode) o.selected = true; avSel.appendChild(o); });
  avSel.addEventListener('change', () => { s.avatarMode = avSel.value; s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server'; updatePreviews(); });
  const bnSel = el('select'); [['server', 'بانر السيرفر'], ['logo', 'بانر المسجد'], ['custom', 'رابط'], ['default', 'الافتراضي']].forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (v === s.bannerMode) o.selected = true; bnSel.appendChild(o); });
  bnSel.addEventListener('change', () => { s.bannerMode = bnSel.value; s.copyProfile = s.avatarMode === 'server' || s.bannerMode === 'server'; updatePreviews(); });
  panes.profile.appendChild(el('div', { class: 'split' }, [
    el('div', { class: 'card' }, [el('h3', { text: '🤖 هوية البوت بالسيرفر' }), el('label', { class: 'field' }, [el('span', { text: 'الاسم' }), nickInp]), el('label', { class: 'field' }, [el('span', { text: 'النبذة' }), bioInp]), el('div', { class: 'row2' }, [el('label', { class: 'field' }, [el('span', { text: 'الأيقونة' }), avSel]), el('label', { class: 'field' }, [el('span', { text: 'البانر' }), bnSel])]), el('button', { type: 'button', class: 'btn btn-primary', text: '🔄 تطبيق الآن', onclick: async () => { try { await api('/api/guilds/' + encodeURIComponent(guildId) + '/settings', { method: 'POST', body: JSON.stringify(s) }); const r = await api('/api/guilds/' + encodeURIComponent(guildId) + '/profile-sync', { method: 'POST' }); toast(r.message || 'تم!'); } catch (e) { toast('❌ ' + e.message, true); } } })]),
    el('div', { class: 'card' }, [el('h3', { text: '👁️ البطاقة' }), el('div', { class: 'pc' }, [el('div', { class: 'pc-banner' }, [pcBanner]), el('div', { class: 'pc-body' }, [el('div', { class: 'pc-av-wrap' }, [pcAvatar, el('span', { class: 'pc-status-dot' })]), pcName, el('span', { class: 'dc-app', style: 'display:inline-block;margin-top:4px;', text: 'APP' }), el('div', { class: 'pc-section' }, [pcBio])])])]),
  ]));

  /* ── Commands ── */
  const tbl = el('table', { class: 'cmd-table' });
  [
    ['/panel', 'لوحة 3 صفحات داخل دسكورد (بدون موقع)'], ['/setup', 'الإعدادات + بحث الدول والمدن'],
    ['/owner', 'لوحة مالك البوت (الوصف، الحالة، السيرفرات)'], ['/ramadan • /imsak', 'رمضان والإمساك والسحور والإفطار'],
    ['/eid • /events', 'الأعياد وتقويم السنة الهجرية'], ['/tasbih', 'سبحة تفاعلية بالأزرار'],
    ['/ayah • /hadith • /dua', 'آية وحديث ودعاء'], ['/prayertimes • /nextprayer', 'المواقيت والعدّاد'],
    ['/qibla • /hijri', 'القبلة والتاريخ الهجري'], ['/voiceadhan', 'الأذان الصوتي بالروم'],
    ['/azkar • /sabah • /masa • /kahf', 'الأذكار والكهف'], ['/info • /help', 'معلومات البوت ورابط الموقع'],
  ].forEach(([k, v]) => tbl.appendChild(el('tr', {}, [el('td', {}, [el('code', { class: 'inline', text: k })]), el('td', { style: 'color:var(--muted);', text: v })])));
  panes.links.appendChild(el('div', { class: 'grid-2' }, [
    el('div', { class: 'card' }, [el('h3', { text: '🔗 الروابط' }), makeCopyRow(editUrl, 'نسخ رابط السيرفر'), makeCopyRow(CFG.baseUrl, 'نسخ رابط الموقع'), CFG.inviteUrl ? makeCopyRow(CFG.inviteUrl, 'نسخ رابط الدعوة') : null]),
    el('div', { class: 'card' }, [el('h3', { text: '⌨️ الأوامر (25)' }), tbl]),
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
