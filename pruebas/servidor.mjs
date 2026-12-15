// Servidor de pruebas: sirve el sitio y reenvía /rest/v1/* a PostgREST (como Supabase).
// Uso: node pruebas/servidor.mjs [puerto=8080] [postgrest=http://localhost:3000]
// En el navegador, config.js debe apuntar a http://localhost:<puerto> (las pruebas lo reemplazan solas).
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUERTO = +(process.argv[2] || 8080), PGRST = process.argv[3] || 'http://localhost:3000';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/rest/v1/')) {
    const cuerpo = await new Promise(ok => { let b = ''; req.on('data', c => b += c); req.on('end', () => ok(b)); });
    try {
      const r = await fetch(PGRST + u.pathname.slice(8) + u.search, { method: req.method, headers: { 'Content-Type': 'application/json' }, body: req.method === 'GET' ? undefined : cuerpo });
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' }); res.end(await r.text());
    } catch (e) { res.writeHead(502); res.end(JSON.stringify({ message: 'sin_base' })); }
    return;
  }
  const f = path.join(RAIZ, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
}).listen(PUERTO, () => console.log(`Pizarra Lumi de prueba en http://localhost:${PUERTO}`));
