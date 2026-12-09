# MedAI Klinika — tibbiy AI yordamchi

Gemini API asosidagi klinika uchun premium, animatsion tibbiy maslahatchi.

## Imkoniyatlar
- 🎬 Animatsion intro (EKG, yurak urishi) va 3D animatsion kirish / ro'yxatdan o'tish ekrani
- 🤖 AI shifokor maslahati (streaming javoblar, markdown, ovozli kiritish va tinglash)
- 🩺 Simptomlar tahlili · 🧪 Tahlil natijalarini izohlash · 💊 Dorilar ma'lumotnomasi · 🚑 Birinchi yordam
- 📅 Qabulga yozilish (bo'lim, shifokor, sana, vaqt) · 🏥 15 ta bo'lim va shifokorlar
- 📊 Kalkulyatorlar: TMI, kaloriya, suv me'yori, tug'ruq sanasi, qon bosimi
- 🚨 Xavfli belgilarni aniqlash va SOS 103 tugmasi
- Suhbatlar tarixi (qurilmada saqlanadi)

## Tuzilishi
```
api/chat.js      # Vercel serverless funksiya — Gemini bilan SSE streaming (kalit faqat serverda)
public/          # Statik frontend (index.html, styles.css, app.js)
dev-server.js    # Mahalliy ishga tushirish uchun
vercel.json
```

## Vercel'ga joylash
1. [vercel.com/new](https://vercel.com/new) → ushbu GitHub repozitoriyani import qiling (Framework: **Other**).
2. **Settings → Environment Variables** ga qo'shing:
   - `GEMINI_API_KEY` — Gemini API kalitingiz
   - `GEMINI_MODEL` — ixtiyoriy (standart: `gemini-flash-latest`)
   - `GEMINI_FALLBACK_MODELS` — ixtiyoriy, vergul bilan ajratilgan zaxira modellar
3. **Deploy**.

## Mahalliy ishga tushirish
```bash
cp .env.example .env.local   # kalitni kiriting
npm run dev                  # http://localhost:3000
```

> ⚠️ MedAI tashxis qo'ymaydi va shifokorni almashtirmaydi. Kirish/hisoblar va qabullar demo rejimida faqat brauzerda saqlanadi.
