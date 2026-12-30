// Timssan — serveur de la web app (fichiers statiques). Développé par Monsieur.H
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json' };
// Icônes servies depuis app.timssan.com (iOS garde en cache les icônes d'un autre domaine)
const ICON = { '/apple-touch-icon.png': 180, '/apple-touch-icon-precomposed.png': 180, '/icon-t-180.png': 180, '/icon-t-512.png': 512 };
const iconCache = {};
async function icon(s) { if (!iconCache[s]) { const r = await fetch(`https://club.timssan.com/icon-${s}.png?v=2`); if (!r.ok) throw new Error('icon'); iconCache[s] = Buffer.from(await r.arrayBuffer()); } return iconCache[s]; }
const files = { '/': 'index.html', '/index.html': 'index.html', '/sw.js': 'sw.js', '/manifest.webmanifest': 'manifest.webmanifest' };
http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (ICON[p]) { try { const b = await icon(ICON[p]); res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' }); return res.end(b); } catch { res.writeHead(502); return res.end(); } }
  const f = files[p] || (p.startsWith('/.well-known/') ? null : 'index.html');
  if (!f) { res.writeHead(404); return res.end(); }
  try {
    const body = await readFile(path.join(dir, f));
    res.writeHead(200, {
      'content-type': types[path.extname(f)] || 'application/octet-stream',
      'cache-control': f === 'sw.js' || f === 'index.html' || f === 'manifest.webmanifest' ? 'no-cache' : 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      ...(f === 'sw.js' ? { 'service-worker-allowed': '/' } : {}),
    });
    res.end(body);
  } catch { res.writeHead(500); res.end(); }
}).listen(process.env.PORT || 3000);
