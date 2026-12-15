// Muestra ejercicios generados para revisarlos a mano. Uso: node pruebas/muestras.mjs 5/mat [cantidad]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(RAIZ + '/index.html', 'utf8');
const H = new Function(html.slice(html.indexOf('const R=(a,b)'), html.indexOf('const H={')) + '\nreturn {R,pick,mix,fmt,mc,near,enNum,nOr};')();
let C; globalThis.LUMI = { contenido(g, m, f) { C = f(H); } };
new Function(fs.readFileSync(`${RAIZ}/contenidos/${process.argv[2]}.js`, 'utf8'))();
const n = +(process.argv[3] || 2);
for (const [code, g] of Object.entries(C.gen)) for (let i = 0; i < n; i++) { const x = g(); console.log(`${code} | ${x.text ? '[' + x.text.slice(0, 60) + '…] ' : ''}${x.q} → ${x.dev ? '(desarrollo)' : x.o[x.a] + '   ✗ ' + x.o.filter((_, j) => j !== x.a).join(' / ')}`); }
