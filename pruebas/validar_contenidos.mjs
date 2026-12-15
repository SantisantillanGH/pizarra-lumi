// Revisa todos los archivos de contenidos/: estructura, volumen mínimo y ejercicios generados.
// Uso: node pruebas/validar_contenidos.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(RAIZ + '/index.html', 'utf8');
const ayudas = html.slice(html.indexOf('const R=(a,b)'), html.indexOf('const H={'));
const H = new Function(ayudas + '\nreturn {R,pick,mix,fmt,mc,near,enNum,nOr};')();
const REG = {}; globalThis.LUMI = { contenido(g, m, f) { REG[g + '/' + m] = f(H); } };
const MAT = { mat: 'MAT', len: 'LEN', ing: 'ING' };
let errores = [], avisos = [], resumen = [];
const todas = {};
for (const g of fs.readdirSync(RAIZ + '/contenidos').filter(x => /^\d$/.test(x)).sort())
  for (const f of fs.readdirSync(`${RAIZ}/contenidos/${g}`).filter(x => x.endsWith('.js'))) {
    new Function(fs.readFileSync(`${RAIZ}/contenidos/${g}/${f}`, 'utf8'))();
    const m = f.replace('.js', ''), c = REG[g + '/' + m];
    if (!c) { errores.push(`${g}/${f}: no llama a LUMI.contenido(${g},'${m}',…)`); continue; }
    c.habilidades.forEach(([code]) => todas[code] = { g: +g, m, c });
  }
const revisar = (code, x, donde) => {
  const e = m => errores.push(`${code} ${donde}: ${m} → ${JSON.stringify(x).slice(0, 160)}`);
  if (!x || typeof x.q !== 'string' || !x.q.trim()) return e('sin consigna');
  if (!Array.isArray(x.h) || x.h.length < 3 || x.h.some(h => !h || typeof h !== 'string')) e('necesita 3 pistas');
  if (x.dev) return;
  if (!Array.isArray(x.o) || x.o.length < 2) return e('menos de 2 opciones');
  if (new Set(x.o).size !== x.o.length) e('opciones repetidas');
  if (!(x.a >= 0 && x.a < x.o.length)) e('respuesta fuera de las opciones');
  if (x.o.some(o => o === '' || /undefined|NaN|null/.test(o))) e('opción vacía o inválida');
  if (/undefined|NaN/.test(x.q + (x.text || ''))) e('consigna con undefined/NaN');
};
for (const [code, { g, m, c }] of Object.entries(todas)) {
  if (!new RegExp(`^${g}-${MAT[m]}-\\d\\d$`).test(code)) errores.push(`${code}: código con formato inválido (esperado ${g}-${MAT[m]}-NN)`);
  const sk = c.habilidades.find(h => h[0] === code);
  sk[2].forEach(p => { if (!todas[p]) errores.push(`${code}: requisito ${p} no existe`); else if (todas[p].g > g) errores.push(`${code}: requisito ${p} es de un grado posterior`); });
  const ex = c.expl && c.expl[code];
  if (!Array.isArray(ex) || ex.length < 2 || !ex[0] || !ex[1]) errores.push(`${code}: falta explicación o ejemplo para Lumi`);
  const banco = (c.banco && c.banco[code]) || [], gen = c.gen && c.gen[code];
  banco.forEach((x, i) => revisar(code, x, 'banco #' + (i + 1)));
  let genSit = 0;
  if (gen) { const vistos = new Set(); for (let i = 0; i < 400; i++) { let x; try { x = gen(); } catch (err) { errores.push(`${code} generador: ${err.message}`); break; } revisar(code, x, 'generado'); if (errores.length > 200) break; vistos.add(x.q + '|' + (x.text || '') + '|' + (x.o ? x.o[x.a] : '')); } genSit = vistos.size; if (genSit < 6) errores.push(`${code}: el generador da solo ${genSit} situaciones distintas`); }
  const textos = banco.filter(x => x.text).length;
  const esLectura = banco.length && textos >= banco.length / 2;
  if (!gen && esLectura && new Set(banco.map(x => x.text)).size < 4) errores.push(`${code}: comprensión lectora con menos de 4 textos`);
  if (!gen && !esLectura && banco.length < 6) errores.push(`${code}: menos de 6 ejercicios fijos (${banco.length})`);
  if (!gen && !banco.length) errores.push(`${code}: sin ejercicios`);
  resumen.push(`${code.padEnd(9)} ${gen ? 'generador (' + genSit + ' situaciones)' : ''}${gen && banco.length ? ' + ' : ''}${banco.length ? banco.length + ' fijos' + (textos ? ' (' + new Set(banco.filter(x => x.text).map(x => x.text)).size + ' textos)' : '') : ''}`);
}
for (const [k, c] of Object.entries(REG)) {
  (c.diag || []).forEach(d => { if (!todas[d]) errores.push(`${k}: diagnóstico usa ${d}, que no existe`); else { const b = (c.banco[d] || []).filter(x => !x.dev); if (!c.gen[d] && !b.length) errores.push(`${k}: diagnóstico usa ${d}, que no tiene preguntas cerradas`); } });
  Object.keys(c.chk || {}).forEach(k2 => { if (!todas[k2.replace(/x$/, '')]) avisos.push(`${k}: lista de control para ${k2}, que no existe`); });
}
const porGrado = {}; for (const [k, c] of Object.entries(REG)) { const g = k.split('/')[0]; porGrado[g] = (porGrado[g] || 0) + (c.diag || []).length; }
console.log(resumen.join('\n'));
console.log('\nPreguntas de diagnóstico por grado:', JSON.stringify(porGrado));
avisos.forEach(a => console.log('AVISO: ' + a));
if (errores.length) { console.log(`\n${errores.length} ERRORES:\n` + [...new Set(errores)].slice(0, 60).join('\n')); process.exit(1); }
console.log(`\nOK: ${Object.keys(todas).length} habilidades en ${Object.keys(REG).length} archivos, sin errores.`);
