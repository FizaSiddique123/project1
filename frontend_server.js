/**
 * ============================================================================
 * CLINICAL TRIAGE AI - FRONTEND APPLICATION SERVER (PORT 3000)
 * Autonomous Clinical Decision Support System & Symptom Triage Platform
 * ============================================================================
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const HOST = '127.0.0.1';
const ROOT_DIR = __dirname;
const BACKEND_URL = 'http://127.0.0.1:8000';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4'
};

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Route mapping
  if (pathname === '/' || pathname === '' || pathname === '/landing.html' || pathname === '/landing' || pathname === '/index.html') {
    pathname = '/landing.html';
  } else if (pathname === '/home' || pathname === '/dashboard' || pathname === '/assessment' || pathname === '/assessment.html') {
    pathname = '/dashboard.html';
  }

  // Optional reverse proxy for /api and /health to avoid any CORS complications
  if (pathname.startsWith('/api/') || pathname === '/health') {
    const proxyReq = http.request(
      `${BACKEND_URL}${req.url}`,
      {
        method: req.method,
        headers: {
          ...req.headers,
          host: '127.0.0.1:8000'
        }
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );

    proxyReq.on('error', (err) => {
      console.error(`[Proxy Error] ${req.method} ${pathname}:`, err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: "Backend API is currently offline. Please ensure Python backend is running on port 8000."
      }));
    });

    req.pipe(proxyReq);
    return;
  }

  // Resolve file path safely
  let filePath = path.join(ROOT_DIR, pathname);

  // Prevent directory traversal
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // If file not found, fallback to landing.html for client routing
      filePath = path.join(ROOT_DIR, 'landing.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    const isText = ['.html', '.css', '.js', '.json', '.txt'].includes(ext);
    const readEncoding = isText ? 'utf8' : null;

    fs.readFile(filePath, readEncoding, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Internal Server Error');
        return;
      }

      if (ext === '.html') {
        try {
          const env = fs.readFileSync(path.join(ROOT_DIR, '.env'), 'utf-8');
          const publishableKeyLine = env.split('\n').find(line => line.startsWith('CLERK_PUBLISHABLE_KEY='));
          if (publishableKeyLine) {
            const publishableKey = publishableKeyLine.split('=')[1].trim();
            content = content.replace(/__CLERK_PUBLISHABLE_KEY__/g, publishableKey);
          }
        } catch (e) {
          console.warn("Could not load or inject CLERK_PUBLISHABLE_KEY", e);
        }
      }

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });
      res.end(content);
    });
  });
});

server.listen(PORT, HOST, () => {
  console.log('====================================================================');
  console.log('🏥 CLINICAL TRIAGE AI — FRONTEND APPLICATION SERVER ONLINE');
  console.log(`👉 USER-FACING APPLICATION: http://${HOST}:${PORT}`);
  console.log(`🔗 CONNECTED BACKEND REST API: ${BACKEND_URL}`);
  console.log('Autonomous Clinical Decision Support System • Enterprise Triage Engine');
  console.log('====================================================================');
});
