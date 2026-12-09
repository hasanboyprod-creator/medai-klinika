// Mahalliy ishga tushirish: `npm run dev` → http://localhost:3000
// (.env.local yoki .env dagi GEMINI_API_KEY ni o'qiydi; Vercel'da kerak emas)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import handler from "./api/chat.js";

for (const file of [".env.local", ".env"]) {
  try {
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  } catch {}
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml" };
const PUB = path.resolve("public");

http.createServer(async (req, res) => {
  if (req.url.startsWith("/api/chat")) {
    let body = "";
    for await (const c of req) body += c;
    try { req.body = JSON.parse(body || "{}"); } catch { req.body = {}; }
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };
    return handler(req, res);
  }
  const p = path.join(PUB, decodeURIComponent(req.url.split("?")[0]) === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(PUB) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.statusCode = 404; return res.end("Not found"); }
  res.setHeader("Content-Type", TYPES[path.extname(p)] || "application/octet-stream");
  fs.createReadStream(p).pipe(res);
}).listen(process.env.PORT || 3000, () => console.log("MedAI → http://localhost:" + (process.env.PORT || 3000)));
