# 🕌 MLJ-PARY-BOY — بوت مواقيت الصلاة والأذكار

**Made by MsTe**

بوت دسكورد متكامل متعدد السيرفرات بتصميم زجاجي ليلي فوق صور مساجد حقيقية، يدعم **220+ دولة** بجميع الإمارات والمناطق والمدن، مع **ثيم وصورة مختلفة لكل صلاة**، وضع **رمضان والأعياد**، **الأذان الصوتي**، **ساعة توقيت حية**، و**24 أمر Slash**.

## أهم المميزات

- 🌐 **الموقع:** `https://mlj-pary-boy-production.up.railway.app`
- 👑 **لوحة مالك البوت الحصرية:** أنت وحدك ترى جميع السيرفرات، اسم وآيدي المالك، عدد الأعضاء، القناة، زر إخراج البوت، و**سجل آخر التنبيهات المرسلة**.
- 🎨 **5 ثيمات وصور مساجد مختلفة لكل صلاة + رمضان:**
  - الفجر (`banner-dawn.jpg`) • الظهر (`banner-day.jpg`) • العصر (`banner-asr.jpg`) • المغرب (`banner-maghrib.jpg`) • العشاء (`banner-twilight.jpg`) • رمضان والعيد (`banner-ramadan.jpg`).
- 🌙 **رمضان والأعياد والسنة الهجرية:** إمساك، سحور، دعاء إفطار، تهاني تلقائية لرمضان والعيدين وعرفة وعاشوراء ورأس السنة الهجرية، والأيام البيض وصيام الإثنين والخميس.
- 🔊 **الأذان الصوتي + ساعة التوقيت الحية:** يدخل الروم الصوتي ويأذن بـ `adhan.mp3` (`@discordjs/voice` + `@snazzah/davey` + `ffmpeg-static` ضمن `optionalDependencies`) + قناة صوتية يتغير اسمها تلقائياً بالصلاة القادمة والوقت.
- 🌍 **220+ دولة** بإماراتها ومدنها بالعربي والإنجليزي (مع معاينة فورية للتوقيت قبل الحفظ وتجديد يومي تلقائي).
- ⌨️ **25 أمر Slash:** `/panel` (3 صفحات تفاعلية) · `/owner` (تحكم المالك) · `/setup` · `/settings` · `/testadhan` · `/voiceadhan` · `/prayertimes` · `/nextprayer` · `/imsak` · `/ramadan` · `/eid` · `/events` · `/qibla` · `/hijri` · `/tasbih` · `/ayah` · `/hadith` · `/dua` · `/azkar` · `/sabah` · `/masa` · `/kahf` · `/info` · `/dashboard` · `/help`.
- ✨ **حالة مخصصة (بدون Watching) + وصف تلقائي:** يضبط البوت حالته عبر `ActivityType.Custom` بدون كلمة `Watching` ويحدّث وصفه (`About Me`) تلقائياً بالرابط القابل للنقر عبر `client.application.edit` — وقابلة للتعديل المباشر من لوحة المالك أو أمر `/owner`.
- ✨ **اختصارات نصية:** `info` · `dashboard` · `tasbih`/`سبحة` · `test`/`تست` · `azkar`/`اذكار` · `sabah`/`صباح` · `masa`/`مساء` · `kahf`/`كهف` · `pre`/`تذكير`.
- 🔒 **الحماية:** Discord OAuth2، عزل كامل لصلاحيات المالك، CSRF + Origin Check، HttpOnly/Secure Cookies، وحفظ دائم في Railway Volume (`/data`).

## الملفات الجديدة والمحدّثة

| الملف | الوظيفة |
|-------|---------|
| `islamic-events.js` | رمضان، الأعياد، تقويم السنة الهجرية، الأيام البيض، آية وحديث يومي |
| `voice-adhan.js` | مشغّل الأذان الصوتي داخل الروم الصوتي (تحميل آمن ومرن) |
| `dashboard-ui.js` | واجهة زجاجية بـ 7 تبويبات + إصلاح `@everyone` والأعلام + سجل المالك |
| `messages.js` | كلام مختصر ومرتب + لون وصورة خاصة لكل صلاة |
| `scheduler.js` | الصلوات، السحور، المناسبات، الجدول اليومي، الصوت، ساعة التوقيت |
| `commands.js` | 24 أمر Slash + `/panel` + `/tasbih` + `/voiceadhan` + Autocomplete |
| `assets/` | `logo.jpg` + 6 بانرات مساجد عالية الجودة |

> لإظهار رابط الموقع في **About Me** للبوت: افتح Discord Developer Portal → General Information وضع:
> `🕌 MLJ-PARY-BOY | 220+ Countries | Dashboard: https://mlj-pary-boy-production.up.railway.app | Made by MsTe`
