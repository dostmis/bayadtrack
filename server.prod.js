import { createServer } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { join, extname } from 'path';
import { request as httpRequest } from 'http';

const DIST = './dist';
const PORT = 5173;
const API_TARGET = 'http://127.0.0.1:8003';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

function serveFile(res, path) {
  try {
    const data = readFileSync(path);
    const ext = extname(path);
    const filename = path.split('/').pop();
    const isServiceWorker = filename === 'sw.js' || filename.startsWith('workbox-');
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': isServiceWorker
        ? 'no-cache, no-store, must-revalidate'
        : ext.match(/\.(js|css|png|jpg|jpeg|svg|ico|webp|woff2?)$/)
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 Not Found</h1>');
  }
}

function proxyAPI(req, res) {
  const target = new URL(req.url, API_TARGET);
  const opts = {
    hostname: target.hostname,
    port: target.port,
    path: target.pathname + target.search,
    method: req.method,
    headers: { ...req.headers, host: target.host },
  };

  const proxy = httpRequest(opts, (pres) => {
    res.writeHead(pres.statusCode, pres.headers);
    pres.pipe(res);
  });

  proxy.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Backend unavailable' }));
  });

  req.pipe(proxy);
}

createServer((req, res) => {
  if (req.url.startsWith('/api/')) return proxyAPI(req, res);
  if (req.url.startsWith('/sanctum/')) return proxyAPI(req, res);
  if (req.url.startsWith('/storage/')) return proxyAPI(req, res);

  const url = new URL(req.url, 'http://localhost');
  let filePath = join(DIST, url.pathname);

  // Serve exact file if it exists
  if (existsSync(filePath) && statSync(filePath).isFile()) {
    return serveFile(res, filePath);
  }

  // SPA fallback: serve index.html for all other routes
  serveFile(res, join(DIST, 'index.html'));
}).listen(PORT, () => {
  console.log(`⚡ BayadTrack production server on http://0.0.0.0:${PORT}`);
});
