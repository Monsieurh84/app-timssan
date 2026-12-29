// Timssan — serveur de la web app (fichiers statiques). Développé par Monsieur.H
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const files = { '/': 'index.html', '/index.html': 'index.html', '/sw.js': 'sw.js', '/manifest.webmanifest': 'manifest.webmanifest' };
http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  const f = files[p] || (p.startsWith('/.well-known/') ? null : 'index.html');
  if (!f) { res.writeHead(404); return res.end(); }
  try {
    const body = await readFile(path.join(dir, f));
    res.writeHead(200, {
      'content-type': types[path.extname(f)] || 'application/octet-stream',
      'cache-control': f === 'sw.js' || f === 'index.html' ? 'no-cache' : 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      ...(f === 'sw.js' ? { 'service-worker-allowed': '/' } : {}),
    });
    res.end(body);
  } catch { res.writeHead(500); res.end(); }
}).listen(process.env.PORT || 3000);
