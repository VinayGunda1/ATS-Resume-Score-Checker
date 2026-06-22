const http = require("http");
const path = require("path");
const fs = require("fs");
const config = require("./config");
const { handleAnalyzeRequest } = require("./modules/analyzeController");
const { getAnalytics } = require("./modules/analytics");

const publicDir = path.join(__dirname, "..", "frontend");

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function serveStatic(req, res) {
  const urlPath = req.url === "/" ? "/index.html" : req.url;
  const filePath = path.normalize(path.join(publicDir, urlPath));

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath);
    const contentTypes = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "application/javascript",
      ".svg": "image/svg+xml"
    };

    res.writeHead(200, { "Content-Type": contentTypes[ext] || "text/plain" });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "POST" && req.url === "/api/analyze") {
      const report = await handleAnalyzeRequest(req);
      sendJson(res, 200, report);
      return;
    }

    if (req.method === "GET" && req.url === "/api/analytics") {
      sendJson(res, 200, getAnalytics());
      return;
    }

    if (req.method === "GET") {
      serveStatic(req, res);
      return;
    }

    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    sendJson(res, error.statusCode || 500, { error: error.message || "Server error" });
  }
});

server.listen(config.port, () => {
  console.log(`ATS Score Checker running at http://localhost:${config.port}`);
});
