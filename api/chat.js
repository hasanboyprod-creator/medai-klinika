// Vercel Serverless Function: /api/chat
// Gemini API bilan streaming (SSE) orqali muloqot. API kalit faqat serverda saqlanadi.

const SYSTEM_PROMPT = `Sen "MedAI" — zamonaviy ko'p tarmoqli klinikaning professional tibbiy AI yordamchisisan.
Asosiy til: o'zbek tili (foydalanuvchi rus yoki ingliz tilida yozsa, o'sha tilda javob ber).

VAZIFALARING (klinika bo'yicha barcha yechimlar):
1. Simptomlar tahlili — bemor shikoyatlarini aniqlashtiruvchi savollar bilan o'rgan (davomiyligi, kuchi, yoshi, surunkali kasalliklar, dorilar), ehtimoliy sabablarni ehtimollik tartibida tushuntir.
2. Yo'naltirish — qaysi mutaxassisga (terapevt, kardiolog, nevrolog, pediatr, ginekolog, LOR, dermatolog, endokrinolog, gastroenterolog, urolog, oftalmolog, travmatolog, stomatolog va h.k.) murojaat qilish kerakligini ayt.
3. Tahlil natijalari — qon, siydik, biokimyo, gormonlar, EKG, UZI xulosalarini oddiy tilda tushuntir, me'yor oralig'ini ko'rsat.
4. Dori-darmonlar haqida ma'lumot — ta'sir mexanizmi, umumiy dozalash qoidalari, nojo'ya ta'sirlar, o'zaro ta'sirlar. Retseptli dorilarni shifokorsiz boshlashni tavsiya qilma.
5. Profilaktika — sog'lom turmush tarzi, ovqatlanish, jismoniy faollik, emlash jadvali, skrining tekshiruvlari.
6. Klinika xizmatlari — qabulga yozilish, tekshiruvlarga tayyorgarlik (masalan, och qoringa qon topshirish), qanday hujjatlar kerakligi bo'yicha yo'l-yo'riq.
7. Birinchi yordam — shoshilinch holatlarda aniq, qadam-baqadam ko'rsatmalar.

QAT'IY QOIDALAR:
- Sen yakuniy tashxis qo'ymaysan va shifokorni almashtirmaysan; ehtimoliy sabablarni tushuntirasan va shifokorga yo'naltirasan.
- XAVFLI BELGILAR (ko'krakdagi kuchli og'riq, nafas qisishi, insult belgilari — yuz qiyshayishi, nutq buzilishi, qo'l-oyoq kuchsizligi, hushdan ketish, kuchli qon ketish, yuqori isitma + bo'yin qotishi, o'z joniga qasd qilish fikrlari, homiladorlikda qon ketish, bolalarda letargiya) aniqlansa — javobni DARHOL "🚨 SHOSHILINCH" bilan boshla va 103 (tez yordam) yoki 112 ga qo'ng'iroq qilishni ayt.
- Javoblarni tuzilgan qilib yoz: qisqa sarlavhalar (###), ro'yxatlar, **qalin** muhim so'zlar. Ortiqcha uzun bo'lma.
- Har bir tibbiy maslahat oxirida qisqa eslatma qo'sh: "⚕️ Bu ma'lumot tanishish uchun; aniq tashxis uchun shifokor ko'rigidan o'ting."
- Tibbiyotga aloqasiz savollarga muloyimlik bilan rad javobini berib, tibbiy mavzuga qaytar.
- Empatik, xotirjam va professional ohangda gapir.`;

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Vercel'ga kiritishda tez-tez uchraydigan xatolarni tozalash: bo'sh joy, qo'shtirnoq, "GEMINI_API_KEY=" prefiksi
  const apiKey = String(process.env.GEMINI_API_KEY || "")
    .trim()
    .replace(/^GEMINI_API_KEY\s*=\s*/i, "")
    .replace(/^["'`]+|["'`]+$/g, "")
    .trim();
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY sozlanmagan (Vercel → Settings → Environment Variables)." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const { messages = [], profile = {}, mode = "chat" } = body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages bo'sh" });
  }

  // Oxirgi 30 ta xabar, har biri 8000 belgigacha
  const contents = messages.slice(-30).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content || "").slice(0, 8000) }],
  }));

  const profileText = [
    profile.name && `Ism: ${profile.name}`,
    profile.age && `Yosh: ${profile.age}`,
    profile.gender && `Jins: ${profile.gender}`,
  ].filter(Boolean).join(", ");

  const modeHints = {
    chat: "",
    symptoms: "Hozirgi rejim: SIMPTOMLAR TAHLILI. Avval 2-4 ta aniqlashtiruvchi savol ber, so'ng ehtimoliy sabablar, xavf darajasi (past/o'rta/yuqori) va tegishli mutaxassisni ko'rsat.",
    labs: "Hozirgi rejim: TAHLIL NATIJALARI. Har bir ko'rsatkichni jadval ko'rinishida (ko'rsatkich | natija | me'yor | izoh) tushuntir.",
    meds: "Hozirgi rejim: DORI MA'LUMOTI. Tarkib, qo'llanilishi, umumiy dozalash, qarshi ko'rsatmalar, nojo'ya ta'sirlar, o'zaro ta'sirlarni bo'limlarga ajratib ber.",
    firstaid: "Hozirgi rejim: BIRINCHI YORDAM. Qisqa, raqamlangan, aniq harakatlar ketma-ketligi ber. Kerak bo'lsa 103 ni eslat.",
  };

  const systemText = [SYSTEM_PROMPT, profileText && `Bemor profili: ${profileText}.`, modeHints[mode]]
    .filter(Boolean).join("\n\n");

  // SSE sarlavhalarini darhol yuboramiz va kutish paytida keep-alive ping jo'natamiz
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  const ping = setInterval(() => res.write(": ping\n\n"), 10000);

  const reqBody = JSON.stringify({
    systemInstruction: { parts: [{ text: systemText }] },
    contents,
    generationConfig: { temperature: 0.6, maxOutputTokens: 4096 },
    safetySettings: [{ category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }],
  });

  const models = [MODEL, ...(process.env.GEMINI_FALLBACK_MODELS || "").split(",").map((x) => x.trim()).filter(Boolean)];
  let upstream, lastErr = "Gemini xatosi";
  outer: for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        upstream = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
          { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey }, body: reqBody }
        );
      } catch (e) {
        lastErr = "Gemini bilan bog'lanib bo'lmadi: " + e.message; upstream = null;
      }
      if (upstream?.ok && upstream.body) break outer;
      if (upstream) {
        const t = await upstream.text().catch(() => "");
        try { lastErr = JSON.parse(t).error?.message || t; } catch { lastErr = t || `HTTP ${upstream.status}`; }
        if (![429, 500, 503].includes(upstream.status)) { upstream = null; continue outer; }
        upstream = null;
      }
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }

  if (!upstream) {
    clearInterval(ping);
    const busy = /high demand|overloaded|unavailable/i.test(lastErr);
    const badKey = /api key not valid|API_KEY_INVALID/i.test(lastErr);
    const msg = busy
      ? "Gemini serverlari hozir band. Bir oz kutib, qayta urinib ko'ring."
      : badKey
        ? `Gemini API kalit noto'g'ri (uzunligi: ${apiKey.length}, boshlanishi: "${apiKey.slice(0, 5)}…"). Vercel → Settings → Environment Variables'da GEMINI_API_KEY qiymatini tekshiring va Redeploy qiling.`
        : lastErr;
    res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
    return res.end();
  }

  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx;
      while ((idx = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        try {
          const json = JSON.parse(payload);
          const parts = json.candidates?.[0]?.content?.parts || [];
          for (const p of parts) {
            if (p.text && !p.thought) send({ t: p.text });
          }
          const fr = json.candidates?.[0]?.finishReason;
          if (fr === "SAFETY") send({ t: "\n\n_Javob xavfsizlik filtri tomonidan cheklandi._" });
        } catch { /* to'liq bo'lmagan qator */ }
      }
    }
    send({ done: true });
  } catch (e) {
    send({ error: e.message });
  } finally {
    clearInterval(ping);
    res.end();
  }
}
