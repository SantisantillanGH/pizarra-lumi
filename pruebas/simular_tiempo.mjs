// Simula cuánto tarda un alumno en completar todos los módulos de su grado:
// diagnóstico + práctica hasta dominar (80% o más) todas las habilidades.
// Usa las funciones reales del motor de index.html y los contenidos reales.
// Uso: node pruebas/simular_tiempo.mjs [alumnos_por_perfil=300]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(RAIZ + '/index.html', 'utf8');
const corte = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));
const N = +(process.argv[2] || 300);

// Supuestos de tiempo (segundos) por grado
const T = {
  3: { mc: 45, wpm: 70, dev: 300, devNum: 180 },
  4: { mc: 40, wpm: 90, dev: 270, devNum: 150 },
  5: { mc: 35, wpm: 110, dev: 240, devNum: 150 },
  6: { mc: 30, wpm: 130, dev: 240, devNum: 120 } };
const EXTRA_ERROR = 20, PISTA = 10, REESCRIBIR = 120;
const PERFILES = [['Avanzado', 0.85], ['Promedio', 0.70], ['Con dificultades', 0.55]];

function motor(grado, ingles) {
  const ctx = new Function(`
    let GRADO=${grado},SK=[],DIAG=[],MATS=[];const byC={},GEN={},BANK={},EXPL={},CHK={},REG={};
    const students={},me='a';const save=()=>{};
    ${corte('const R=(a,b)', 'function cargar(')}
    ${corte('const keyOf=', 'const kindOf=')}
    ${corte('const sc=(s,c)', 'const avgS=')}
    ${corte('function nextSkill(', '/* ---------- Diagnóstico')}
    globalThis.LUMI={contenido(g,m,f){REG[g+'/'+m]={g:+g,m,c:f(H)}}};
    return {H,R,pick,item,markSeen,keyOf,nextSkill,record,sc,unlocked,students,byC,GEN,BANK,REG,
      set(sk,d){SK=sk;DIAG=d},get SK(){return SK},get DIAG(){return DIAG}};`)();
  for (const g of ['3', '4', '5', '6']) for (const m of ['mat', 'len', 'ing']) {
    new Function(fs.readFileSync(`${RAIZ}/contenidos/${g}/${m}.js`, 'utf8'))();
    const r = ctx.REG[g + '/' + m], c = r.c;
    c.habilidades = c.habilidades.map(([code, n, p]) => ({ s: m, c: code, n, p, g: +g }));
    c.habilidades.forEach(x => ctx.byC[x.c] = x);
    Object.assign(ctx.GEN, c.gen || {}); Object.assign(ctx.BANK, c.banco || {});
  }
  const ms = ['mat', 'len'].concat(ingles ? ['ing'] : []);
  ctx.set(ms.flatMap(m => ctx.REG[grado + '/' + m].c.habilidades), ms.flatMap(m => ctx.REG[grado + '/' + m].c.diag || []));
  return ctx;
}
const palabras = t => (t || '').split(/\s+/).filter(Boolean).length;
function tiempo(X, g) {
  const t = T[g];
  if (X.dev) return X.ans != null ? t.devNum : t.dev;
  return t.mc + (X.text ? palabras(X.text) / t.wpm * 60 : 0);
}
function alumno(grado, ingles, p) {
  const M = motor(grado, ingles), s = M.students.a = { m: {}, hist: [], vistos: [] };
  let seg = 0, ejercicios = 0, dev = 0;
  // Diagnóstico
  const dres = {};
  for (const c of M.DIAG) { let x, n = 0; do { x = M.item(c, s); n++ } while (x.dev && n < 20); seg += tiempo(x, grado); dres[c] = Math.random() < p; }
  const segDiag = seg;
  for (const [c, ok] of Object.entries(dres)) { s.m[c] = ok ? 65 : 15; if (ok) M.byC[c].p.forEach(q => { s.m[q] = Math.max(s.m[q] || 0, 80) }) }
  M.SK.forEach(k => { if (!(k.c in s.m) && !k.p.length) s.m[k.c] = 25 });
  // Práctica hasta dominar todo
  while (M.SK.some(k => M.sc(s, k.c) < 80) && ejercicios < 5000) {
    const k = M.nextSkill(s), X = M.item(k.c, s); M.markSeen(s, X);
    s.ultSk = [k.c].concat((s.ultSk || []).filter(c => c !== k.c)).slice(0, 2);
    ejercicios++; if (X.dev) dev++;
    let t = tiempo(X, grado), pista = Math.random() < (1 - p) * 0.3 ? 1 : 0; t += pista * PISTA;
    const ok = Math.random() < p;
    if (!ok) t += X.dev ? REESCRIBIR : EXTRA_ERROR + PISTA;
    M.record(ok, k.c, pista, X.dev ? 'dev' : 'mc');
    seg += t;
  }
  const previas = new Set(s.hist.filter(h => M.byC[h.sk] && M.byC[h.sk].g < grado).map(h => h.sk)).size;
  const porSk = M.SK.map(k => s.hist.filter(h => h.sk === k.c).length);
  return { seg, segDiag, ejercicios, dev, previas, porSk, skills: M.SK.length, diag: M.DIAG.length };
}
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)] };
const p10 = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length * 0.1)], p90 = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length * 0.9)];
const hm = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min` };
console.log(`Simulación: ${N} alumnos por perfil. Mediana (rango del 10% al 90%).\n`);
for (const [g, ing] of [[3, false], [3, true], [4, true], [5, true], [6, true]]) {
  const r0 = alumno(g, ing, 0.7);
  console.log(`== ${g}° grado ${ing ? 'con' : 'sin'} Inglés · ${r0.skills} habilidades · diagnóstico de ${r0.diag} preguntas ==`);
  for (const [nom, p] of PERFILES) {
    const L = Array.from({ length: N }, () => alumno(g, ing, p));
    const s = L.map(x => x.seg), e = L.map(x => x.ejercicios);
    console.log(`  ${nom.padEnd(17)} (acierta ${Math.round(p * 100)}%): ${hm(med(s)).padStart(10)}  (${hm(p10(s))} a ${hm(p90(s))}) · ${med(e)} ejercicios (${med(L.map(x => x.dev))} de escritura) · diagnóstico ${hm(med(L.map(x => x.segDiag)))} · practica ${med(L.map(x => x.previas))} del grado anterior · ${(med(L.map(x => x.porSk.reduce((a, b) => a + b, 0) / x.porSk.length))).toFixed(1)} ejercicios por habilidad · ${Math.ceil(med(s) / 1200)} sesiones de 20 min`);
  }
  console.log('');
}
console.log('Supuestos de tiempo por ejercicio (segundos):', JSON.stringify(T), `· error +${EXTRA_ERROR + PISTA}s · texto a reescribir +${REESCRIBIR}s`);
