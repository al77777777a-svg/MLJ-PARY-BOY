# 🕌 وقت الصلاة | Prayer Time

**Made by MsTe**

بوت دسكورد احترافي متعدد السيرفرات لتنبيهات مواقيت الصلاة والأذكار، يدعم **220+ دولة** بجميع الإمارات والمناطق والمدن، مع **5 ثيمات مساجد مختلفة**، وضع **رمضان والأعياد**، **الأذان الصوتي**، **ساعة توقيت حية**، و**25 أمر Slash**.

## جاهز للتوثيق على Discord (Verified Ready)

- ✅ **بدون أي Privileged Intents:** يعتمد فقط على `Guilds` و`GuildVoiceStates` (تمت إزالة `MessageContent` و`GuildMembers` و`GuildMessages`).
- ✅ **صفحات قانونية مدمجة:**
  - `/terms` — شروط الاستخدام (`Terms of Service`)
  - `/privacy` — سياسة الخصوصية (`Privacy Policy`)
- ✅ **وصف وحالة مخصصة احترافية:** بدون كلمة `Watching` (`ActivityType.Custom`) وتحديث تلقائي لوصف البوت (`About Me`) برابط الموقع القابل للنقر.

## أهم المميزات

- 👑 **لوحة مالك البوت الحصرية:** عرض جميع السيرفرات، اسم وآيدي المالك، عدد الأعضاء، سجل آخر التنبيهات، وتعديل وصف وحالة البوت العامة من الموقع أو `/owner`.
- 🎨 **5 ثيمات وصور مساجد مختلفة لكل صلاة + رمضان:** الفجر · الظهر · العصر · المغرب · العشاء · رمضان والعيد.
- 🌙 **رمضان والأعياد والسنة الهجرية:** إمساك، سحور، دعاء إفطار، تهاني المناسبات تلقائياً، الأيام البيض، وصيام الإثنين والخميس.
- 🔊 **الأذان الصوتي + ساعة التوقيت الحية** (`@discordjs/voice` + `@snazzah/davey` + `ffmpeg-static`).
- 🌍 **220+ دولة** بإماراتها ومدنها بالعربي والإنجليزي (مع معاينة فورية للتوقيت وتجديد يومي تلقائي).
- ⌨️ **25 أمر Slash:** `/panel` (3 صفحات تفاعلية) · `/owner` · `/setup` · `/settings` · `/testadhan` · `/voiceadhan` · `/prayertimes` · `/nextprayer` · `/imsak` · `/ramadan` · `/eid` · `/events` · `/qibla` · `/hijri` · `/tasbih` · `/ayah` · `/hadith` · `/dua` · `/azkar` · `/sabah` · `/masa` · `/kahf` · `/info` · `/dashboard` · `/help`.

## تغيير الرابط إلى Prayer Time في Railway (بدون MLJ)

1. افتح **Railway** → مشروع البوت → **Settings → Networking**.
2. بجانب الدومين اضغط **Edit** وغيّر الاسم إلى `prayer-time-production.up.railway.app` (أو أي اسم يحتوي على `prayer-time` بدون `mlj`).
3. في **Variables** حدّث `DASHBOARD_URL` إلى الرابط الجديد (مثل `https://prayer-time-production.up.railway.app`).
4. في **Discord Developer Portal → OAuth2 → Redirects** أضف `https://الرابط-الجديد/callback` واحفظ.
5. في **General Information**:
   - **Name:** `وقت الصلاة | Prayer Time`
   - **Terms of Service URL:** `https://الرابط-الجديد/terms`
   - **Privacy Policy URL:** `https://الرابط-الجديد/privacy`
6. في **Bot**: أطفئ `MESSAGE CONTENT INTENT` و`SERVER MEMBERS INTENT` و`PRESENCE INTENT`.
