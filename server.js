const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

const DOCTORS_FILE = path.join(ROOT, "data", "doctors.json");
const DISEASES_FILE = path.join(ROOT, "data", "diseases.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": MIME_TYPES[".json"] });
  res.end(JSON.stringify(payload));
}

function safeReadJson(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw);
}

function handleApi(req, res, parsedUrl) {
  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed" });
    return true;
  }

  if (parsedUrl.pathname === "/api/health") {
    sendJson(res, 200, { status: "ok", timestamp: new Date().toISOString() });
    return true;
  }

  if (parsedUrl.pathname === "/api/doctors") {
    const q = (parsedUrl.searchParams.get("q") || "").trim().toLowerCase();
    const doctors = safeReadJson(DOCTORS_FILE);
    const data = q
      ? doctors.filter((doctor) => doctor.name.toLowerCase().includes(q))
      : doctors;

    sendJson(res, 200, { count: data.length, data });
    return true;
  }

  if (parsedUrl.pathname === "/api/diseases") {
    const q = (parsedUrl.searchParams.get("q") || "").trim().toLowerCase();
    const diseases = safeReadJson(DISEASES_FILE);
    const data = q
      ? diseases.filter((disease) => disease.name.toLowerCase().includes(q))
      : diseases;

    sendJson(res, 200, { count: data.length, data });
    return true;
  }

  return false;
}

function serveStatic(req, res, parsedUrl) {
  let filePath = parsedUrl.pathname === "/" ? "/index.html" : parsedUrl.pathname;
  filePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, "");

  const absolutePath = path.join(ROOT, filePath);
  if (!absolutePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(absolutePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(absolutePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    if (!handleApi(req, res, parsedUrl)) {
      serveStatic(req, res, parsedUrl);
    }
  } catch (error) {
    sendJson(res, 500, { error: "Internal server error" });
  }
});

server.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
