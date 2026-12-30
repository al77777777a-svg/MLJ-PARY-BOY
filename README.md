# 🕌 بوت مواقيت الصلاة - Discord Prayer Bot

**Made by Misty**

بوت دسكورد متعدد السيرفرات لتنبيهات مواقيت الصلاة والأذكار مع لوحة تحكم ويب عامة تعمل من المتصفح لكل السيرفرات، وتخصيص كامل للبوت والإيمبد والأيقونة والبانر.

## المميزات

- ✅ **لوحة تحكم عامة على الويب (جاهزة لـ Railway)**: يفتحها أي شخص من المتصفح ويسجّل دخوله بـ Discord؛ يظهر له فقط السيرفرات التي يملك فيها صلاحية `Administrator` أو `Manage Server`.
- ✅ **تحكم كامل لكل سيرفر** (`settings.json`):
  - القناة، المدينة، الدولة، طريقة الحساب، المنشن، والصلوات المفعّلة
  - تذكير ما قبل الأذان، وقت الأذان، صوت الأذان (`adhan.mp3`)، أذكار ما بعد الصلاة، الصباح، والمساء
  - **هوية ومظهر البوت**: تغيير اسم البوت (`Nickname`)، النبذة (`Bio`)، اختيار مصدر الأيقونة والبانر (نسخ من السيرفر تلقائياً / رابط مخصص آمن / الافتراضي)
  - **تخصيص كامل للإيمبد**: اللون (`Hex`)، عنوان الأذان، رسالة إضافية بمتغيرات `{prayer}` و`{time}` و`{next}` و`{city}`، نص التذييل (مع `Made by Misty`)، الصورة المصغّرة، وصورة/GIF كبيرة + **معاينة مباشرة**
- ✅ **أوامر Slash:** `/setup`، `/settings`، `/prayertimes`، `/nextprayer`، `/azkar`، `/sabah`، `/masa`، `/testadhan`
- ✅ **اختصارات نصية:** `test`/`تست`، `azkar`/`اذكار`، `sabah`/`صباح`، `masa`/`مساء`، `pre`/`تذكير`

## النشر على Railway (ليعمل للجميع من جوجل/المتصفح)

1. ارفع المشروع إلى **GitHub Repo** (تأكد أن `.env` غير مرفوع — محمي داخل `.gitignore`).
2. افتح [Railway](https://railway.app) → **New Project** → **Deploy from GitHub repo** واختر المستودع.
3. من تبويب **Settings** → **Networking** اضغط **Generate Domain** ليظهر لك رابط مثل:
   `https://your-bot.up.railway.app`
4. *(موصى به جداً)* من تبويب **Volumes** أضف Volume واربطه بالمسار `/data` حتى لا تضيع إعدادات السيرفرات عند إعادة النشر.
5. من تبويب **Variables** أضف:
   - `DISCORD_TOKEN` = توكن البوت
   - `CLIENT_SECRET` = من **Discord Developer Portal → OAuth2**
   - `DATA_DIR` = `/data` *(إذا أضفت Volume)*
   - `DASHBOARD_URL` = اختياري (البوت يكتشف `RAILWAY_PUBLIC_DOMAIN` تلقائياً!)
6. من **Discord Developer Portal**:
   - في **Bot**: فعّل **Public Bot** و**MESSAGE CONTENT INTENT**.
   - في **OAuth2 → Redirects**: أضف الرابط:
     `https://your-bot.up.railway.app/callback`
     ثم اضغط **Save Changes**.
7. بعدها افتح رابط Railway من أي متصفح (جوجل/كروم) — سيعمل لكل السيرفرات، وبمجرد تسجيل الدخول يعدّل كل أدمن البوت بالكامل في سيرفره!

## التشغيل المحلي

```bash
npm install
copy .env.example .env
# عبّي DISCORD_TOKEN و CLIENT_SECRET
npm start
```

> نقطة الفحص الصحي لـ Railway جاهزة على `/health` وتظهر `Made by Misty`.
