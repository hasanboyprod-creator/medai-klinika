/* MedAI Klinika — frontend */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------- Storage (xavfsiz) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("medai:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("medai:" + k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem("medai:" + k); } catch {} },
  };

  const toast = (msg) => {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  };

  // ---------- Klinika ma'lumotlari ----------
  const DEPTS = [
    { id: "terapiya", ic: "🩺", name: "Terapiya", c: "#22d3ee", d: "Umumiy ko'rik, shamollash, surunkali kasalliklar nazorati.", docs: [["Aziza Karimova", "Oliy toifali terapevt, 15 yil"], ["Rustam Aliyev", "Terapevt, 9 yil"]] },
    { id: "kardiologiya", ic: "❤️", name: "Kardiologiya", c: "#f43f5e", d: "Yurak-qon tomir kasalliklari, EKG, EXO-KG, gipertoniya.", docs: [["Bahodir Tursunov", "Kardiolog, t.f.n., 20 yil"], ["Nilufar Saidova", "Kardiolog, 11 yil"]] },
    { id: "nevrologiya", ic: "🧠", name: "Nevrologiya", c: "#8b5cf6", d: "Bosh og'rig'i, migren, bel og'rig'i, uyqu buzilishlari.", docs: [["Jamshid Rahimov", "Nevrolog, 14 yil"]] },
    { id: "pediatriya", ic: "🧸", name: "Pediatriya", c: "#fbbf24", d: "0–18 yosh bolalar salomatligi, emlash, rivojlanish nazorati.", docs: [["Dilnoza Yusupova", "Pediatr, 12 yil"], ["Sardor Ergashev", "Pediatr, 7 yil"]] },
    { id: "ginekologiya", ic: "🌸", name: "Ginekologiya", c: "#f472b6", d: "Ayollar salomatligi, homiladorlikni kuzatish, UZI.", docs: [["Malika Hasanova", "Akusher-ginekolog, 16 yil"]] },
    { id: "endokrinologiya", ic: "🧬", name: "Endokrinologiya", c: "#14b8a6", d: "Qandli diabet, qalqonsimon bez, gormonal buzilishlar.", docs: [["Otabek Nazarov", "Endokrinolog, 10 yil"]] },
    { id: "gastro", ic: "🫃", name: "Gastroenterologiya", c: "#34d399", d: "Oshqozon-ichak, jigar, o't pufagi kasalliklari, FGDS.", docs: [["Gulnora Mirzayeva", "Gastroenterolog, 13 yil"]] },
    { id: "lor", ic: "👂", name: "LOR (Otorinolaringologiya)", c: "#38bdf8", d: "Quloq, burun, tomoq kasalliklari, sinusit, tonzillit.", docs: [["Anvar Qodirov", "LOR shifokor, 11 yil"]] },
    { id: "dermatologiya", ic: "🧴", name: "Dermatologiya", c: "#fb923c", d: "Teri, soch, tirnoq kasalliklari, allergik toshmalar.", docs: [["Kamola Ismoilova", "Dermatolog, 8 yil"]] },
    { id: "urologiya", ic: "💧", name: "Urologiya", c: "#60a5fa", d: "Buyrak, siydik yo'llari, erkaklar salomatligi.", docs: [["Farhod Umarov", "Urolog, 15 yil"]] },
    { id: "oftalmologiya", ic: "👁", name: "Oftalmologiya", c: "#a78bfa", d: "Ko'rish tekshiruvi, ko'z bosimi, katarakta, linzalar.", docs: [["Shahlo Abdullayeva", "Oftalmolog, 12 yil"]] },
    { id: "travmatologiya", ic: "🦴", name: "Travmatologiya va ortopediya", c: "#e2e8f0", d: "Jarohatlar, sinishlar, bo'g'imlar, umurtqa muammolari.", docs: [["Bekzod Xolmatov", "Travmatolog-ortoped, 17 yil"]] },
    { id: "stomatologiya", ic: "🦷", name: "Stomatologiya", c: "#5eead4", d: "Tish davolash, gigiyena, implant, ortodontiya.", docs: [["Lola Sobirova", "Stomatolog, 9 yil"]] },
    { id: "laboratoriya", ic: "🧪", name: "Laboratoriya", c: "#c084fc", d: "Qon, siydik, biokimyo, gormonlar, PCR tahlillari.", docs: [["Laboratoriya xizmati", "Har kuni 07:30–15:00"]] },
    { id: "diagnostika", ic: "📡", name: "UZI va diagnostika", c: "#2dd4bf", d: "UZI, rentgen, EKG, MRT/KT yo'llanmalari.", docs: [["Ulug'bek Sharipov", "Radiolog, 14 yil"]] },
  ];

  const MODES = {
    chat: {
      title: "AI shifokor maslahati", orb: "🤖",
      h: "Salom{n}! Men MedAI — klinikangizning tibbiy yordamchisiman",
      p: "Sog'lig'ingiz bo'yicha istalgan savolni bering: simptomlar, tahlillar, dorilar, profilaktika yoki qaysi shifokorga borish kerakligi.",
      cards: [["🤒 Isitma va yo'tal", "3 kundan beri 38°C isitma va quruq yo'tal bor. Nima qilishim kerak?"], ["💓 Qon bosimi", "Qon bosimim 150/95. Bu xavflimi va nima qilishim kerak?"], ["🥗 Sog'lom ovqatlanish", "Xolesterinni tushirish uchun qanday ovqatlanish kerak?"], ["💉 Emlash", "Kattalar uchun qaysi emlashlar tavsiya etiladi?"]],
      chips: ["Qaysi shifokorga borishim kerak?", "Yaxshi uxlay olmayapman", "Immunitetni qanday oshirish mumkin?", "Tekshiruvlardan oldin nimalarga e'tibor berish kerak?"],
    },
    symptoms: {
      title: "Simptomlar tahlili", orb: "🩺",
      h: "Simptomlaringizni tasvirlab bering",
      p: "Nima bezovta qilyapti, qachondan beri, qanchalik kuchli? Men aniqlashtiruvchi savollar beraman va ehtimoliy sabablar hamda kerakli mutaxassisni ko'rsataman.",
      cards: [["🤕 Bosh og'rig'i", "Bir haftadan beri ertalab bosh og'rig'i bo'lyapti, ba'zan ko'ngil aynaydi."], ["🫁 Nafas qisishi", "Zinadan chiqqanda nafas qisilyapti va charchoq sezyapman."], ["🤢 Qorin og'rig'i", "Ovqatdan keyin qorinning yuqori qismida achishish va og'riq bor."], ["🦵 Bo'g'im og'rig'i", "Tizzalarim ertalab qotib qoladi va og'riydi."]],
      chips: ["Bosh aylanishi", "Yurak tez urishi", "Allergik toshma", "Bel og'rig'i", "Doimiy charchoq"],
    },
    labs: {
      title: "Tahlil natijalari", orb: "🧪",
      h: "Tahlil natijalaringizni tushuntirib beraman",
      p: "Qon, siydik, biokimyo, gormon yoki boshqa tahlil ko'rsatkichlarini yozing (nomi, qiymati, birligi). Men ularni oddiy tilda izohlayman.",
      cards: [["🩸 Umumiy qon tahlili", "Gemoglobin 105 g/l, leykotsitlar 11.2, ECHT 28 mm/soat. Bu nimani anglatadi?"], ["🍬 Qand miqdori", "Och qoringa glyukoza 6.4 mmol/l, HbA1c 6.1%. Bu diabetmi?"], ["🧈 Lipidlar", "Umumiy xolesterin 6.2, LDL 4.1, HDL 0.9, triglitseridlar 2.3"], ["🦋 Qalqonsimon bez", "TTG 6.8 mIU/l, erkin T4 12 pmol/l"]],
      chips: ["Ferritin past", "ALT va AST yuqori", "Siydikda oqsil", "Vitamin D tahlili", "Kreatinin me'yori"],
    },
    meds: {
      title: "Dorilar haqida", orb: "💊",
      h: "Dori-darmonlar bo'yicha ma'lumotnoma",
      p: "Dori nomini yozing — tarkibi, qo'llanilishi, nojo'ya ta'sirlari va boshqa dorilar bilan o'zaro ta'sirini tushuntiraman.",
      cards: [["💊 Paratsetamol", "Paratsetamol: kattalar va bolalar uchun xavfsiz doza qancha?"], ["🔀 O'zaro ta'sir", "Ibuprofen va aspirinni birga ichish mumkinmi?"], ["🦠 Antibiotiklar", "Antibiotiklarni qachon ichish kerak va qachon kerak emas?"], ["🤰 Homiladorlik", "Homiladorlikda qaysi og'riq qoldiruvchilar xavfsiz?"]],
      chips: ["Metformin", "Omeprazol", "Amlodipin", "Setirizin", "Vitamin D dozasi"],
    },
    firstaid: {
      title: "Birinchi yordam", orb: "🚑",
      h: "Shoshilinch holatda nima qilish kerak?",
      p: "Hayot uchun xavfli holatda darhol 103 ga qo'ng'iroq qiling. Quyida holatni tanlang — qadam-baqadam yo'riqnoma beraman.",
      cards: [["🔥 Kuyish", "Qaynoq suvdan kuyganda birinchi yordam qanday ko'rsatiladi?"], ["🫀 Yurak to'xtashi", "Odam hushini yo'qotdi va nafas olmayapti — yurak-o'pka reanimatsiyasi qanday qilinadi?"], ["🍖 Bo'g'ilish", "Ovqat tiqilib qolib bo'g'ilganda nima qilish kerak (Geymlix usuli)?"], ["🩸 Qon ketish", "Kuchli qon ketishini qanday to'xtatish mumkin?"]],
      chips: ["Insult belgilari", "Zaharlanish", "Isitmali tutqanoq (bola)", "Suyak sinishi", "Allergik shok"],
    },
  };

  // ---------- State ----------
  let user = store.get("session", null);
  let chats = store.get("chats", []);
  let current = null; // {id,title,mode,messages:[]}
  let mode = "chat";
  let controller = null;

  // ---------- Particles ----------
  (function particles() {
    const c = $("#particles"), ctx = c.getContext("2d");
    let w, h, pts = [];
    const resize = () => {
      w = c.width = innerWidth * devicePixelRatio; h = c.height = innerHeight * devicePixelRatio;
      const n = Math.min(70, Math.floor(innerWidth / 18));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.6 + .4 }));
    };
    resize(); addEventListener("resize", resize);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const D = 130 * devicePixelRatio;
    (function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * devicePixelRatio, 0, 7); ctx.fillStyle = "rgba(165,243,252,.6)"; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < D) { ctx.strokeStyle = `rgba(34,211,238,${(1 - d / D) * .18})`; ctx.lineWidth = devicePixelRatio * .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      requestAnimationFrame(loop);
    })();
  })();

  // ---------- Screens ----------
  function show(id) {
    const cur = $(".screen.active");
    const next = $("#" + id);
    if (cur === next) return;
    if (cur) {
      cur.classList.remove("active"); cur.classList.add("leaving");
      setTimeout(() => cur.classList.remove("leaving"), 650);
      setTimeout(() => next.classList.add("active"), 350);
    } else next.classList.add("active");
    if (id === "auth") setTimeout(countUp, 1300);
  }

  function countUp() {
    $$("[data-count]").forEach((el) => {
      const to = +el.dataset.count; let n = 0;
      const step = () => { n++; el.textContent = n; if (n < to) setTimeout(step, 900 / to); };
      step();
    });
  }

  // BPM animatsiyasi
  setInterval(() => { const b = $("#bpm"); if (b) b.textContent = 68 + Math.floor(Math.random() * 9); }, 1400);

  // ---------- Ripple ----------
  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn,.send");
    if (!btn) return;
    const r = btn.getBoundingClientRect(), s = Math.max(r.width, r.height);
    const sp = document.createElement("span");
    sp.className = "ripple"; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    btn.appendChild(sp); setTimeout(() => sp.remove(), 650);
  });

  // ---------- Auth ----------
  const card = $("#authCard");
  card.addEventListener("pointermove", (e) => {
    if (innerWidth < 1000) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
  });
  card.addEventListener("pointerleave", () => (card.style.transform = ""));

  $$(".tab").forEach((t) => t.addEventListener("click", () => {
    $$(".tab").forEach((x) => x.classList.toggle("active", x === t));
    $(".tabs").classList.toggle("reg", t.dataset.tab === "register");
    $("#loginForm").classList.toggle("active", t.dataset.tab === "login");
    $("#registerForm").classList.toggle("active", t.dataset.tab === "register");
  }));

  $$(".toggle-pass").forEach((i) => {
    const fn = () => { const inp = i.parentElement.querySelector("input"); inp.type = inp.type === "password" ? "text" : "password"; i.textContent = inp.type === "password" ? "👁" : "🙈"; };
    i.addEventListener("click", fn); i.addEventListener("keydown", (e) => e.key === "Enter" && fn());
  });

  async function hash(s) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("medai::" + s));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  const normPhone = (p) => String(p || "").replace(/\D/g, "");
  function fail(form, msg) {
    $(".form-error", form).textContent = msg;
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  }
  async function withLoading(form, fn) {
    const b = $("button[type=submit]", form); b.classList.add("loading");
    await new Promise((r) => setTimeout(r, 700));
    try { await fn(); } finally { b.classList.remove("loading"); }
  }

  $("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target, fd = new FormData(f);
    withLoading(f, async () => {
      const phone = normPhone(fd.get("phone")), pass = fd.get("password");
      if (phone.length < 7 || !pass) return fail(f, "Telefon raqam va parolni kiriting");
      const users = store.get("users", {});
      const u = users[phone];
      if (!u || u.pass !== (await hash(pass))) return fail(f, "Telefon yoki parol noto'g'ri");
      login({ name: u.name, age: u.age, gender: u.gender, phone });
    });
  });

  $("#registerForm").addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target, fd = new FormData(f);
    withLoading(f, async () => {
      const name = String(fd.get("name") || "").trim(), phone = normPhone(fd.get("phone")), pass = String(fd.get("password") || "");
      if (name.length < 2) return fail(f, "Ismingizni kiriting");
      if (phone.length < 7) return fail(f, "Telefon raqam noto'g'ri");
      if (pass.length < 4) return fail(f, "Parol kamida 4 belgi bo'lsin");
      const users = store.get("users", {});
      if (users[phone]) return fail(f, "Bu raqam allaqachon ro'yxatdan o'tgan");
      users[phone] = { name, age: fd.get("age") || "", gender: fd.get("gender") || "", pass: await hash(pass) };
      store.set("users", users);
      login({ name, age: users[phone].age, gender: users[phone].gender, phone });
    });
  });

  $("#guestBtn").addEventListener("click", () => login({ name: "Mehmon", guest: true }));

  function login(u) {
    user = u; store.set("session", u);
    toast(`Xush kelibsiz, ${u.name}! 👋`);
    enterApp();
  }

  $("#logoutBtn").addEventListener("click", () => {
    store.del("session"); user = null;
    $$(".auth-form").forEach((f) => { f.reset(); $(".form-error", f).textContent = ""; });
    show("auth");
  });

  // ---------- App ----------
  function enterApp() {
    $("#userName").textContent = user.name;
    $("#avatar").textContent = (user.name || "M").trim()[0].toUpperCase();
    $("#userMeta").textContent = user.guest ? "Mehmon rejimi" : [user.age && user.age + " yosh", user.gender].filter(Boolean).join(" · ") || "Bemor";
    show("app");
    renderHistory();
    setMode("chat");
  }

  // Sidebar (mobile)
  $("#openSide").addEventListener("click", () => $("#sidebar").classList.add("open"));
  $("#closeSide").addEventListener("click", () => $("#sidebar").classList.remove("open"));

  $$(".nav-item").forEach((n) => n.addEventListener("click", () => {
    $$(".nav-item").forEach((x) => x.classList.toggle("active", x === n));
    const v = n.dataset.view;
    if (v === "chat") setMode(n.dataset.mode);
    else showView(v, n.lastChild.textContent.trim());
    $("#sidebar").classList.remove("open");
  }));

  function showView(v, title) {
    $$(".view").forEach((x) => x.classList.toggle("active", x.id === "view-" + v));
    $("#viewTitle").textContent = title;
    if (v === "booking") renderBooking();
    if (v === "departments") renderDepts();
  }

  function setMode(m, keepChat) {
    mode = m;
    $$(".nav-item[data-view=chat]").forEach((x) => x.classList.toggle("active", x.dataset.mode === m));
    showView("chat", MODES[m].title);
    if (!keepChat) { current = null; renderMessages(); }
    renderChips();
  }

  $("#newChat").addEventListener("click", () => { setMode(mode); $("#sidebar").classList.remove("open"); $("#input").focus(); });

  // ---------- Chat rendering ----------
  const md = (t) => {
    if (window.marked && window.DOMPurify) return DOMPurify.sanitize(marked.parse(t, { breaks: true, gfm: true }));
    return t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/\n/g, "<br>");
  };

  function welcomeHTML() {
    const M = MODES[mode];
    const n = user && !user.guest ? ", " + user.name.split(" ")[0] : "";
    return `<div class="welcome">
      <div class="w-orb">${M.orb}</div>
      <h3>${M.h.replace("{n}", n)}</h3>
      <p>${M.p}</p>
      <div class="cards">${M.cards.map((c, i) => `<button class="qcard" style="animation-delay:${.1 + i * .08}s" data-q="${c[1].replace(/"/g, "&quot;")}"><b>${c[0]}</b><small>${c[1]}</small></button>`).join("")}</div>
    </div>`;
  }

  function renderChips() {
    $("#chips").innerHTML = MODES[mode].chips.map((c, i) => `<button class="chip" style="animation-delay:${i * .05}s">${c}</button>`).join("");
  }
  $("#chips").addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c) send(c.textContent); });
  $("#messages").addEventListener("click", (e) => {
    const q = e.target.closest(".qcard"); if (q) return send(q.dataset.q);
    const cp = e.target.closest("[data-copy]");
    if (cp) { const t = current.messages[+cp.dataset.copy].content; navigator.clipboard?.writeText(t).then(() => toast("Nusxa olindi ✓")); }
    const sp = e.target.closest("[data-speak]");
    if (sp && "speechSynthesis" in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(current.messages[+sp.dataset.speak].content.replace(/[#*_`|>-]/g, " "));
      u.lang = "uz-UZ"; speechSynthesis.speak(u);
    }
  });

  function msgHTML(m, i) {
    const urgent = m.role === "assistant" && /SHOSHILINCH|🚨/.test(m.content);
    if (m.role === "user") return `<div class="msg user"><div class="av">${$("#avatar").textContent}</div><div class="bubble">${md(m.content).replace(/<\/?p>/g, "")}</div></div>`;
    return `<div class="msg ai"><div class="av">+</div><div class="bubble ${urgent ? "urgent" : ""} ${m.error ? "error" : ""}">${md(m.content)}
      ${m.error ? "" : `<div class="msg-tools"><button data-copy="${i}">📋 Nusxa</button><button data-speak="${i}">🔊 Tinglash</button></div>`}</div></div>`;
  }

  function renderMessages() {
    const box = $("#messages");
    if (!current || !current.messages.length) { box.innerHTML = welcomeHTML(); return; }
    box.innerHTML = current.messages.map(msgHTML).join("");
    box.scrollTop = box.scrollHeight;
  }

  function renderHistory() {
    const ul = $("#historyList");
    const mine = chats.filter((c) => c.owner === ownerKey()).slice(0, 30);
    ul.innerHTML = mine.length ? mine.map((c) => `<li data-id="${c.id}" class="${current && current.id === c.id ? "active" : ""}"><span>${MODES[c.mode]?.orb || "💬"}</span><span class="t">${escapeHTML(c.title)}</span><button class="del" data-del="${c.id}" aria-label="O'chirish">✕</button></li>`).join("") : `<li style="cursor:default">Hozircha suhbat yo'q</li>`;
  }
  const escapeHTML = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ownerKey = () => (user && user.phone) || "guest";

  $("#historyList").addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (del) {
      e.stopPropagation();
      chats = chats.filter((c) => c.id !== del.dataset.del); store.set("chats", chats);
      if (current && current.id === del.dataset.del) { current = null; renderMessages(); }
      return renderHistory();
    }
    const li = e.target.closest("li[data-id]"); if (!li) return;
    const c = chats.find((x) => x.id === li.dataset.id); if (!c) return;
    current = c; setMode(c.mode, true); renderMessages(); renderHistory();
    $("#sidebar").classList.remove("open");
  });

  function saveChats() { store.set("chats", chats.slice(0, 100)); renderHistory(); }

  // ---------- Sending ----------
  const input = $("#input");
  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 180) + "px"; });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("#composer").requestSubmit(); } });
  $("#composer").addEventListener("submit", (e) => {
    e.preventDefault();
    if (controller) { controller.abort(); return; }
    send(input.value);
  });

  async function send(text) {
    text = String(text || "").trim();
    if (!text || controller) return;
    input.value = ""; input.style.height = "auto";

    if (!current) {
      current = { id: Date.now().toString(36), title: text.slice(0, 48), mode, owner: ownerKey(), messages: [] };
      chats.unshift(current);
    }
    current.messages.push({ role: "user", content: text });
    saveChats();

    const box = $("#messages");
    if (box.querySelector(".welcome")) box.innerHTML = "";
    box.insertAdjacentHTML("beforeend", msgHTML(current.messages.at(-1)));
    box.insertAdjacentHTML("beforeend", `<div class="msg ai" id="pending"><div class="av">+</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>`);
    box.scrollTop = box.scrollHeight;

    const sendBtn = $("#sendBtn");
    sendBtn.classList.add("stop"); sendBtn.innerHTML = `<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`;
    controller = new AbortController();
    let out = "";
    const bubble = $("#pending .bubble");
    const slowT = setTimeout(() => { if (!out && $("#pending")) bubble.insertAdjacentHTML("beforeend", `<small style="display:block;color:var(--muted);margin-top:6px">AI javobni tayyorlamoqda, biroz kuting…</small>`); }, 12000);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, profile: user?.guest ? {} : { name: user?.name, age: user?.age, gender: user?.gender }, messages: current.messages.map(({ role, content }) => ({ role, content })) }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Server xatosi (${res.status})`);
      }
      const reader = res.body.getReader(), dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const events = buf.split("\n\n"); buf = events.pop();
        for (const ev of events) {
          const line = ev.trim(); if (!line.startsWith("data:")) continue;
          const d = JSON.parse(line.slice(5));
          if (d.error) throw new Error(d.error);
          if (d.t) {
            out += d.t;
            bubble.innerHTML = `<div class="cursor">${md(out)}</div>`;
            const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 160;
            if (nearBottom) box.scrollTop = box.scrollHeight;
          }
        }
      }
      if (!out) throw new Error("Javob bo'sh qaytdi. Qayta urinib ko'ring.");
      current.messages.push({ role: "assistant", content: out });
    } catch (err) {
      if (err.name === "AbortError") {
        if (out) current.messages.push({ role: "assistant", content: out + "\n\n_(to'xtatildi)_" });
      } else {
        current.messages.push({ role: "assistant", content: "⚠️ " + (err.message || "Xatolik yuz berdi"), error: true });
      }
    } finally {
      clearTimeout(slowT);
      controller = null;
      sendBtn.classList.remove("stop"); sendBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2-6-8-2z"/></svg>`;
      // xato xabarlarini tarixda saqlamaslik (keyingi so'rovga ketmasin)
      const last = current.messages.at(-1);
      $("#pending")?.remove();
      if (last.role === "assistant") box.insertAdjacentHTML("beforeend", msgHTML(last, current.messages.length - 1));
      if (last.error) current.messages.pop();
      box.scrollTop = box.scrollHeight;
      saveChats();
    }
  }

  // ---------- Ovozli kiritish ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $("#micBtn");
  if (!SR) mic.style.display = "none";
  else {
    let rec = null;
    mic.addEventListener("click", () => {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = "uz-UZ"; rec.interimResults = true;
      const base = input.value;
      rec.onresult = (e) => { input.value = base + " " + [...e.results].map((r) => r[0].transcript).join(""); input.dispatchEvent(new Event("input")); };
      rec.onend = () => { rec = null; mic.classList.remove("rec"); };
      rec.onerror = () => toast("Mikrofon ishlamadi");
      rec.start(); mic.classList.add("rec");
    });
  }

  // ---------- Bo'limlar ----------
  function renderDepts() {
    $("#deptGrid").innerHTML = DEPTS.map((d, i) => `<div class="dept" style="--c:${d.c};animation-delay:${i * .05}s">
      <div class="ic">${d.ic}</div><h4>${d.name}</h4><p>${d.d}</p>
      ${d.docs.map((x) => `<div class="doc"><span class="ph">${x[0].split(" ").map((s) => s[0]).join("").slice(0, 2)}</span><div>${x[0]}<small>${x[1]}</small></div></div>`).join("")}
      <div class="acts"><button class="btn primary" data-book="${d.id}">Yozilish</button><button class="btn soft" data-ask="${d.name}">AI dan so'rash</button></div>
    </div>`).join("");
  }
  $("#deptGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-book]");
    if (b) { $$(".nav-item").forEach((x) => x.classList.toggle("active", x.dataset.view === "booking")); showView("booking", "Qabulga yozilish"); $("#deptSelect").value = b.dataset.book; fillDoctors(); return; }
    const a = e.target.closest("[data-ask]");
    if (a) { setMode("chat"); send(`${a.dataset.ask} bo'limiga qanday holatlarda murojaat qilish kerak va qabulga qanday tayyorlanish lozim?`); }
  });

  // ---------- Qabulga yozilish ----------
  const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
  let selSlot = null;
  function renderBooking() {
    const ds = $("#deptSelect");
    if (!ds.options.length) {
      ds.innerHTML = DEPTS.filter((d) => d.id !== "laboratoriya").map((d) => `<option value="${d.id}">${d.ic} ${d.name}</option>`).join("");
      const di = $("#dateInput"), t = new Date(); t.setDate(t.getDate() + 1);
      di.min = new Date().toISOString().slice(0, 10); di.value = t.toISOString().slice(0, 10);
      ds.addEventListener("change", fillDoctors); di.addEventListener("change", renderSlots); $("#doctorSelect").addEventListener("change", renderSlots);
    }
    fillDoctors(); renderAppts();
  }
  function fillDoctors() {
    const d = DEPTS.find((x) => x.id === $("#deptSelect").value) || DEPTS[0];
    $("#doctorSelect").innerHTML = d.docs.map((x) => `<option>${x[0]}</option>`).join("");
    renderSlots();
  }
  function renderSlots() {
    const key = $("#doctorSelect").value + $("#dateInput").value;
    // Band vaqtlarni deterministik simulyatsiya qilish
    let h = 0; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const mine = store.get("appts", []).filter((a) => a.doctor === $("#doctorSelect").value && a.date === $("#dateInput").value).map((a) => a.time);
    selSlot = null;
    $("#slots").innerHTML = SLOTS.map((s, i) => `<button type="button" class="slot ${((h >> i) & 3) === 0 || mine.includes(s) ? "busy" : ""}" data-s="${s}">${s}</button>`).join("");
  }
  $("#slots").addEventListener("click", (e) => {
    const s = e.target.closest(".slot"); if (!s) return;
    $$(".slot").forEach((x) => x.classList.toggle("sel", x === s)); selSlot = s.dataset.s;
  });
  $("#bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selSlot) return toast("Iltimos, vaqtni tanlang ⏰");
    const fd = new FormData(e.target), d = DEPTS.find((x) => x.id === fd.get("dept"));
    const appts = store.get("appts", []);
    appts.push({ id: Date.now(), owner: ownerKey(), dept: d.name, ic: d.ic, doctor: fd.get("doctor"), date: fd.get("date"), time: selSlot, note: fd.get("note") });
    store.set("appts", appts);
    toast(`✅ ${fd.get("date")} kuni soat ${selSlot} ga yozildingiz`);
    e.target.note.value = ""; renderSlots(); renderAppts();
  });
  function renderAppts() {
    const list = store.get("appts", []).filter((a) => a.owner === ownerKey()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const M = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
    $("#apptList").innerHTML = list.length ? list.map((a) => { const [y, m, dd] = a.date.split("-"); return `<li class="appt"><div class="when"><b>${+dd}</b><small>${M[+m - 1]} · ${a.time}</small></div><div class="info"><b>${a.ic} ${a.dept}</b><small>${escapeHTML(a.doctor)}</small>${a.note ? `<small>“${escapeHTML(a.note)}”</small>` : ""}</div><button data-cancel="${a.id}">Bekor qilish</button></li>`; }).join("") : `<li class="empty">Hozircha qabul yo'q.<br>Chapdagi formadan yoziling.</li>`;
  }
  $("#apptList").addEventListener("click", (e) => {
    const c = e.target.closest("[data-cancel]"); if (!c) return;
    store.set("appts", store.get("appts", []).filter((a) => a.id !== +c.dataset.cancel));
    renderAppts(); renderSlots(); toast("Qabul bekor qilindi");
  });

  // ---------- Kalkulyatorlar ----------
  $$(".calc").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f)), out = $(".calc-out", f);
    const R = (big, p, meter) => (out.innerHTML = `<div class="result"><div class="big">${big}</div>${meter != null ? `<div class="meter"><i style="left:0"></i></div>` : ""}<p>${p}</p></div>`, meter != null && requestAnimationFrame(() => requestAnimationFrame(() => ($(".meter i", out).style.left = Math.max(2, Math.min(98, meter)) + "%"))));
    switch (f.dataset.calc) {
      case "bmi": {
        const b = v.w / (v.h / 100) ** 2;
        const [t, adv] = b < 18.5 ? ["Vazn yetishmovchiligi", "Terapevt yoki dietolog bilan maslahatlashing."] : b < 25 ? ["Me'yoriy vazn ✓", "Ajoyib! Sog'lom turmush tarzini davom ettiring."] : b < 30 ? ["Ortiqcha vazn", "Ovqatlanish va jismoniy faollikka e'tibor bering."] : ["Semizlik", "Endokrinolog va dietolog ko'rigi tavsiya etiladi."];
        return R(b.toFixed(1), `<b>${t}</b> — ${adv}`, ((b - 15) / 25) * 100);
      }
      case "bmr": {
        const bmr = 10 * v.w + 6.25 * v.h - 5 * v.a + (v.g === "m" ? 5 : -161);
        const tdee = Math.round(bmr * v.act);
        return R(`${tdee} kkal`, `Bazal almashinuv: ${Math.round(bmr)} kkal. Vazn kamaytirish uchun ≈ ${tdee - 400} kkal, oshirish uchun ≈ ${tdee + 300} kkal.`);
      }
      case "water": {
        const l = (v.w * 0.033).toFixed(1);
        return R(`${l} litr`, `Taxminan ${Math.round(l / 0.25)} stakan. Issiq havo va sportda ko'proq iching. Yurak/buyrak kasalligida shifokor bilan kelishing.`);
      }
      case "preg": {
        const d = new Date(v.d); const due = new Date(d); due.setDate(due.getDate() + 280);
        const wk = Math.floor((Date.now() - d) / 864e5 / 7);
        return R(due.toLocaleDateString("uz-UZ", { day: "numeric", month: "long", year: "numeric" }), wk >= 0 && wk <= 42 ? `Hozirgi muddat: ~${wk} hafta. Ginekolog kuzatuvida bo'ling.` : "Sanani tekshiring.");
      }
      case "bp": {
        const s = +v.s, d = +v.d;
        const [t, p, m] = s >= 180 || d >= 120 ? ["🚨 Gipertonik kriz", "Darhol 103 ga qo'ng'iroq qiling!", 98] : s >= 140 || d >= 90 ? ["2-daraja gipertoniya", "Kardiolog ko'rigi zarur.", 78] : s >= 130 || d >= 80 ? ["1-daraja gipertoniya", "Turmush tarzini o'zgartiring, shifokorga uchrashing.", 58] : s >= 120 ? ["Ko'tarilgan bosim", "Tuz va stressni kamaytiring, nazorat qiling.", 40] : s < 90 || d < 60 ? ["Past bosim (gipotoniya)", "Bosh aylanishi bo'lsa, terapevtga murojaat qiling.", 5] : ["Me'yoriy bosim ✓", "Ajoyib natija!", 22];
        return R(`${s}/${d}`, `<b>${t}</b> — ${p}`, m);
      }
    }
  }));

  // ---------- Boshlash ----------
  setTimeout(() => (user ? enterApp() : show("auth")), 3400);
})();
