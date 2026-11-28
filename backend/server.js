const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "frontend");
const port = process.env.PORT || 4173;
const bookings = [];

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function send(res, status, body, type) {
  res.writeHead(status, {
    "Content-Type": type,
    "Access-Control-Allow-Origin": "*"
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, JSON.stringify({ ok: true, bookings: bookings.length }), "application/json");
  }

  if (req.method === "GET" && url.pathname === "/api/bookings") {
    return send(res, 200, JSON.stringify(bookings), "application/json");
  }

  if (req.method === "POST" && url.pathname === "/api/bookings") {
    try {
      const booking = await readBody(req);
      if (!booking.hotel || !booking.email || !booking.name) {
        return send(res, 400, JSON.stringify({ error: "Name, email, and hotel are required." }), "application/json");
      }
      bookings.unshift({ ...booking, storedAt: new Date().toISOString() });
      return send(res, 201, JSON.stringify({ ok: true, ref: booking.ref }), "application/json");
    } catch {
      return send(res, 400, JSON.stringify({ error: "Invalid JSON." }), "application/json");
    }
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, "Method not allowed", "text/plain");
  }

  let filePath = url.pathname === "/" ? "/index.html" : url.pathname;
  const safe = path.normalize(filePath).replace(/^(\.\.[/\\])+/, "");
  const full = path.join(root, safe);
  if (!full.startsWith(root)) return send(res, 403, "Forbidden", "text/plain");

  fs.readFile(full, (error, data) => {
    if (error) return send(res, 404, "Not found", "text/plain");
    const type = types[path.extname(full)] || "application/octet-stream";
    send(res, 200, data, type);
  });
});

server.listen(port, () => {
  console.log(`HarborStay running at http://localhost:${port}`);
});
