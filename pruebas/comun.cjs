// Ayudas compartidas por las pruebas en navegador.
// Variables: LUMI_APP (sitio, por defecto http://localhost:8080/),
//            LUMI_API (URL de Supabase o del servidor de pruebas; por defecto el mismo sitio),
//            LUMI_KEY (clave pública; por defecto 'local').
const { chromium, devices } = require('playwright');
const APP = process.env.LUMI_APP || 'http://localhost:8080/';
const API = process.env.LUMI_API || APP.replace(/\/$/, '');
const KEY = process.env.LUMI_KEY || 'local';
const OUT = __dirname + '/capturas/';
const errores = []; let ok = 0;
const check = (c, m) => { if (!c) throw new Error('FALLÓ: ' + m); ok++; console.log('  ✓ ' + m); };
async function rpc(fn, args) {
  const r = await fetch(API + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(args) });
  const t = await r.text(); if (!r.ok) throw new Error(fn + ': ' + t); return t ? JSON.parse(t) : null;
}
async function abrir(browser, opts) {
  const ctx = await browser.newContext(opts);
  await ctx.route('**/config.js', r => r.fulfill({ contentType: 'text/javascript', body: `window.LUMI_CONFIG={supabaseUrl:'${API}',supabaseAnonKey:'${KEY}'}` }));
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errores.push(m.text()) });
  return p;
}
const shot = (p, n) => p.screenshot({ path: OUT + n + '.png', fullPage: true });
async function docente(p, u, pin) {
  await p.goto(APP); await p.fill('#dU', u); await p.fill('#dP', pin); await p.click('#fDo .btn');
  await p.waitForSelector('h1:has-text("Así viene"), h1:has-text("Paso 2 de 2")');
}
async function alumnoEntra(p, codigo, nombre, pin) {
  await p.goto(APP + '#curso-' + codigo);
  await p.click(`[data-pk] >> text="${nombre}"`);
  const nuevo = await p.locator('#p2').count();
  await p.fill('#p1', pin); if (nuevo) await p.fill('#p2', pin);
  await p.click('#fPin .btn');
  await p.waitForSelector('nav [data-go=inicio]');
}
// Cuenta docente con un curso del grado pedido y alumnos. Devuelve {tk, curso, alumnos:{nombre:id}}
async function preparar(usuario, pin, grado, ingles, nombres, div = 'A') {
  let d = await rpc('docente_entrar', { p_usuario: usuario, p_pin: pin });
  if (d.error) d = await rpc('docente_registrar', { p_usuario: usuario, p_pin: pin });
  const tk = d.token;
  let c = await rpc('curso_guardar', { p_token: tk, p_id: null, p_division: div, p_turno: 'Mañana', p_escuela: 'Prueba', p_grado: grado, p_ingles: ingles });
  if (c.error) c = (await rpc('docente_cursos', { p_token: tk })).cursos.find(x => x.grado === grado && x.div === div);
  await rpc('alumnos_agregar', { p_token: tk, p_curso: c.id, p_nombres: nombres });
  const pan = await rpc('curso_panel', { p_token: tk, p_curso: c.id });
  return { tk, curso: c, alumnos: Object.fromEntries(pan.alumnos.map(a => [a.nombre, a.id])) };
}
module.exports = { chromium, devices, APP, API, KEY, OUT, errores, check, rpc, abrir, shot, docente, alumnoEntra, preparar, get ok() { return ok; } };
