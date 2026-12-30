// ─── Terms of Service & Privacy Policy pages (Discord Verification) ───
const { APP_NAME, CREDIT_TEXT } = require('./options');

function renderLegalPage(kind, { baseUrl = '' } = {}) {
    const isPrivacy = kind === 'privacy';
    const titleAr = isPrivacy ? 'سياسة الخصوصية' : 'شروط الاستخدام';
    const titleEn = isPrivacy ? 'Privacy Policy' : 'Terms of Service';
    const pageTitle = `${titleAr} | ${titleEn} — ${APP_NAME}`;
    const updated = '2026-12-31';

    const sections = isPrivacy
        ? `
        <section>
          <h2>1. البيانات التي يجمعها البوت / Data We Collect</h2>
          <p>يعمل بوت <strong>${APP_NAME}</strong> بدون أي صلاحيات حسّاسة (Privileged Intents):</p>
          <ul>
            <li>لا يقرأ محتوى رسائل الأعضاء (<code>MessageContent</code> معطّل).</li>
            <li>لا يتتبع قائمة الأعضاء أو حالاتهم (<code>GuildMembers</code> و<code>Presence</code> معطّلان).</li>
            <li>يخزّن فقط إعدادات كل سيرفر التي يضبطها الأدمن: معرّف السيرفر (Guild ID)، معرّف القناة المختارة، الدولة والمدينة، طريقة الحساب، وإعدادات المظهر والتنبيهات.</li>
            <li>عند تسجيل الدخول للوحة التحكم عبر Discord OAuth2 نطلب <code>identify</code> و<code>guilds</code> فقط للتحقق من صلاحية الإدارة، وتُحفظ الجلسة في الذاكرة مؤقتاً وتنتهي تلقائياً.</li>
          </ul>
          <p class="en">We do <strong>not</strong> read message content, track members, or store personal messages. Only server-level settings chosen by server administrators (Guild ID, channel ID, city/country, calculation method, and theme preferences) are stored. OAuth2 sessions use <code>identify</code> and <code>guilds</code> solely to verify admin permissions.</p>
        </section>
        <section>
          <h2>2. كيفية استخدام البيانات / How Data Is Used</h2>
          <p>تُستخدم الإعدادات المحفوظة فقط لإرسال تنبيهات مواقيت الصلاة والأذكار والأذان الصوتي داخل السيرفر الذي قام بضبطها، ولا تُباع أو تُشارك مع أي طرف ثالث.</p>
          <p class="en">Stored settings are used strictly to deliver prayer notifications, adhkar, and optional voice adhan inside the configured Discord server. Data is never sold or shared with third parties.</p>
        </section>
        <section>
          <h2>3. الحفظ والأمان والحذف / Retention & Deletion</h2>
          <p>تُحفظ إعدادات السيرفرات في ملف تخزين خاص على الخادم. لإيقاف جميع التنبيهات أو حذف بيانات سيرفرك يمكنك إخراج البوت من السيرفر أو مسح القناة من لوحة التحكم، كما يمكنك التواصل مع مالك البوت لطلب الحذف النهائي.</p>
          <p class="en">Server settings are kept on private server storage. Removing the bot stops all activity immediately. Server admins may contact the bot owner (${CREDIT_TEXT}) at any time to request permanent deletion of their server configuration.</p>
        </section>`
        : `
        <section>
          <h2>1. القبول والاستخدام / Acceptance & Use</h2>
          <p>بإضافتك أو استخدامك لبوت <strong>${APP_NAME}</strong> أو لوحة التحكم الخاصة به فإنك توافق على هذه الشروط وعلى <a href="https://discord.com/terms" target="_blank" rel="noopener noreferrer">شروط خدمة Discord</a>.</p>
          <p class="en">By inviting or using <strong>${APP_NAME}</strong> or its web dashboard, you agree to these Terms and to <a href="https://discord.com/terms" target="_blank" rel="noopener noreferrer">Discord's Terms of Service</a>.</p>
        </section>
        <section>
          <h2>2. طبيعة الخدمة / Service Description</h2>
          <p>يوفّر البوت تنبيهات مجانية لمواقيت الصلاة والأذكار والتقويم الهجري والأذان الصوتي عبر بيانات API فلكية (Aladhan). قد تختلف المواقيت بدقائق بسيطة حسب المسجد المحلي أو الرؤية الشرعية، لذا يتيح البوت تعديل الدقائق لكل صلاة يدوياً.</p>
          <p class="en">The bot provides free prayer time alerts, adhkar, Hijri occasions, and optional voice adhan using astronomical API data (Aladhan). Times may vary slightly from local mosque sightings; admins can apply per-prayer minute offsets.</p>
        </section>
        <section>
          <h2>3. المسؤولية وإدارة السيرفر / Admin Responsibility</h2>
          <p>مسؤول السيرفر وحده هو المخوّل بضبط القناة والمنشن (<code>@everyone</code> أو الرتب) داخل سيرفره، ويُمنع إساءة استخدام البوت أو إرسال تنبيهات مزعجة أو محاولة تعطيل الخدمة أو تجاوز الصلاحيات.</p>
          <p class="en">Server administrators are responsible for choosing appropriate channels and mention settings. Abuse, spamming, or attempting to exploit or disrupt the bot or dashboard is prohibited and may result in removal from the service.</p>
        </section>
        <section>
          <h2>4. التوفّر والتحديثات / Availability</h2>
          <p>نحرص على استمرارية الخدمة 24/7، ومع ذلك تُقدَّم الخدمة كما هي بدون ضمان خلوها التام من الانقطاعات، ويحق لمالك البوت (${CREDIT_TEXT}) تحديث الميزات أو إيقاف الخدمة لأي سيرفر مخالف للشروط.</p>
          <p class="en">The service is provided "as is" on a best-effort 24/7 basis. The developer (${CREDIT_TEXT}) may update features or restrict access for servers violating these terms.</p>
        </section>`;

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pageTitle}</title>
<meta name="theme-color" content="#050b16">
<link rel="icon" type="image/jpeg" href="/assets/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800;900&family=Inter:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; color: #f8fafc;
    font-family: 'Tajawal', 'Inter', system-ui, sans-serif;
    background: #040914;
    display: flex; flex-direction: column;
  }
  .bg-scene {
    position: fixed; inset: 0; z-index: -2;
    background: url('/assets/banner-twilight.jpg') center 38% / cover no-repeat;
  }
  .bg-scrim {
    position: fixed; inset: 0; z-index: -1;
    background: linear-gradient(180deg, rgba(4,9,20,.65), rgba(4,9,20,.95));
  }
  .wrap { max-width: 820px; width: 100%; margin: 0 auto; padding: 28px 18px 48px; flex: 1; }
  header {
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    padding: 12px 18px; border-radius: 999px;
    background: rgba(7,13,26,.78); border: 1px solid rgba(255,255,255,.12);
    backdrop-filter: blur(22px); margin-bottom: 24px;
  }
  .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit; font-weight: 800; }
  .brand img { width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid rgba(232,195,90,.6); }
  .back {
    padding: 7px 16px; border-radius: 999px; text-decoration: none; color: #fae6a2;
    border: 1px solid rgba(232,195,90,.4); background: rgba(232,195,90,.12); font-size: 13px; font-weight: 800;
  }
  .card {
    background: rgba(10,17,32,.78); border: 1px solid rgba(235,198,98,.26);
    border-radius: 22px; padding: 28px 26px; backdrop-filter: blur(24px);
    box-shadow: 0 24px 60px rgba(0,0,0,.5);
  }
  h1 { margin: 0 0 6px; font-size: 28px; color: #fae6a2; }
  .meta { color: #9eb3cf; font-size: 13px; margin-bottom: 22px; }
  section { padding: 14px 0; border-top: 1px solid rgba(255,255,255,.08); }
  h2 { margin: 0 0 8px; font-size: 17px; color: #f8fafc; }
  p, li { color: #d5e2f2; line-height: 1.85; font-size: 14.5px; }
  ul { margin: 6px 0; padding-right: 20px; }
  p.en { direction: ltr; text-align: left; font-family: 'Inter', sans-serif; font-size: 13px; color: #9eb3cf; margin-top: 8px; }
  code { background: rgba(0,0,0,.45); padding: 1px 6px; border-radius: 5px; color: #fae6a2; direction: ltr; unicode-bidi: isolate; display: inline-block; font-size: 12.5px; }
  a { color: #60a5fa; }
  footer {
    text-align: center; padding: 16px; font-size: 12.5px; color: #9eb3cf;
    border-top: 1px solid rgba(255,255,255,.08); background: rgba(4,9,20,.8);
  }
  footer a { color: #fae6a2; margin: 0 8px; text-decoration: none; font-weight: 700; }
</style>
</head>
<body>
<div class="bg-scene"></div>
<div class="bg-scrim"></div>
<div class="wrap">
  <header>
    <a class="brand" href="/">
      <img src="/assets/logo.jpg" alt="${APP_NAME}">
      <span>${APP_NAME}</span>
    </a>
    <a class="back" href="/">← الرئيسية</a>
  </header>
  <main class="card">
    <h1>${titleAr} — ${titleEn}</h1>
    <div class="meta">${APP_NAME} • ${CREDIT_TEXT} • Last updated: ${updated}${baseUrl ? ` • ${baseUrl}` : ''}</div>
    ${sections}
  </main>
</div>
<footer>
  <a href="/terms">شروط الاستخدام (Terms)</a> •
  <a href="/privacy">سياسة الخصوصية (Privacy)</a> •
  <strong>${CREDIT_TEXT}</strong>
</footer>
</body>
</html>`;
}

module.exports = { renderLegalPage };
