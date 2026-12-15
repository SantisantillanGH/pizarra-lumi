// Prueba de la etapa (a) en Chromium: grados, Inglés por curso y datos de la versión 1.
// Requiere la base local (pruebas/base_local.sh + datos_v1.mjs + migracion_v2.sql),
// PostgREST en :3000 y el sitio servido en :8080.
const { chromium, devices } = require('playwright');
const APP = 'http://localhost:8080/', API = 'http://localhost:8080', RPC = 'http://localhost:3000';
const OUT = __dirname + '/capturas/';
const errores = [];
let ok = 0; const check = (c, m) => { if (!c) throw new Error('FALLÓ: ' + m); ok++; console.log('  ✓ ' + m); };
async function abrir(browser, opts) {
  const ctx = await browser.newContext(opts);
  await ctx.route('**/config.js', r => r.fulfill({ contentType: 'text/javascript', body: `window.LUMI_CONFIG={supabaseUrl:'${API}',supabaseAnonKey:'local'}` }));
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errores.push(m.text()) });
  return p;
}
const shot = (p, n) => p.screenshot({ path: OUT + n + '.png', fullPage: true });
(async () => {
  const browser = await chromium.launch();
  // ---- Docente en PC ----
  console.log('Docente (PC)');
  const d = await abrir(browser, { viewport: { width: 1280, height: 860 } });
  await d.goto(APP);
  await d.fill('#dU', 'profe.v1'); await d.fill('#dP', '2580'); await d.click('#fDo .btn');
  await d.waitForSelector('text=Así viene 4° B');
  check(true, 'el curso de la versión 1 aparece como 4° B');
  const anaTxt = await d.locator('.st', { hasText: 'Ana' }).innerText();
  check(!/Matemática 0%/.test(anaTxt) && /Matemática \d+%/.test(anaTxt), 'el avance de Ana (códigos de la v1) se sigue viendo: ' + anaTxt.match(/Matemática \d+%/)[0]);
  await shot(d, 'a1-docente-curso-4');
  // crear 5° A con Inglés y 3° A sin Inglés
  for (const [g, div, ing] of [['5', 'A', true], ['3', 'A', false]]) {
    await d.click('[data-go=cursos]'); await d.click('[data-cnew]');
    await d.selectOption('#cGra', g);
    check(await d.isChecked('#cIng') === ing, `${g}°: Inglés viene ${ing ? 'activado' : 'desactivado'} por defecto`);
    await d.selectOption('#cDiv', div); await d.fill('#cEsc', 'EP N° 7');
    if (g === '3') await shot(d, 'a2-docente-nuevo-curso-3');
    await d.click('#fCu .btn');
    await d.waitForSelector(`text=Así viene ${g}° ${div}`);
    check(true, `se creó el curso ${g}° ${div}`);
  }
  // repetido
  await d.click('[data-go=cursos]'); await d.click('[data-cnew]'); await d.selectOption('#cGra', '5'); await d.selectOption('#cDiv', 'A'); await d.fill('#cEsc', 'EP N° 7'); await d.click('#fCu .btn');
  await d.waitForSelector('text=Ya tenés un curso con ese grado');
  check(true, 'no deja crear dos cursos iguales (mismo grado, división, turno y escuela)');
  await d.click('[data-go=cursos]');
  const lista = await d.locator('.list').innerText();
  check(/3° A/.test(lista) && /4° B/.test(lista) && /5° A/.test(lista), 'Mis cursos lista 3° A, 4° B y 5° A');
  await shot(d, 'a3-docente-mis-cursos');
  // abrir 3° A y cargar un alumno
  const abrir3 = d.locator('.tx', { hasText: '3° A' }).locator('[data-cur]');
  if (await abrir3.count()) await abrir3.click(); else await d.click('[data-go=curso]');
  await d.waitForSelector('text=Así viene 3° A');
  await d.fill('#nn', 'Dani'); await d.click('#add .btn'); await d.waitForSelector('.st >> text=Dani');
  const cod3 = (await d.locator('.code').innerText()).replace('-', '');
  check(true, 'alumno Dani agregado a 3° A (código ' + cod3 + ')');
  await d.click('[data-go=mapa]'); await d.waitForSelector('text=están en preparación');
  check(!(await d.locator('h2', { hasText: 'Inglés' }).count()), 'el mapa de 3° A no muestra Inglés');
  // ---- Alumna de 4° (v1) en celular ----
  console.log('Alumna de 4° (celular)');
  const a = await abrir(browser, { ...devices['Pixel 7'] });
  const cod4 = await (await fetch(RPC + '/rpc/docente_entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"p_usuario":"profe.v1","p_pin":"2580"}' })).json()
    .then(r => fetch(RPC + '/rpc/docente_cursos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: r.token }) })).then(r => r.json()).then(r => r.cursos.find(c => c.grado === 4).codigo);
  await a.goto(APP + '#curso-' + cod4);
  await a.click('[data-pk] >> text=Ana'); await a.fill('#p1', '3691'); await a.click('#fPin .btn');
  await a.waitForSelector('text=Tu avance por materia');
  check(await a.locator('nav [data-go=ing]').count() === 1, 'en 4° ve la materia Inglés');
  const dom = await a.locator('.sk', { hasText: 'Matemática' }).first().innerText();
  check(/[1-9]\d* de 10 habilidades dominadas/.test(dom), 'conserva sus habilidades dominadas de la v1: ' + dom.split('\n')[1]);
  await shot(a, 'a4-alumna-4-inicio-celular');
  await a.click('nav [data-go=mat]'); await a.waitForSelector('.ex');
  const codes = await a.locator('.sk .code').allInnerTexts();
  check(codes.length === 10 && codes.every(c => c.startsWith('4-MAT-')), 've solo las 10 habilidades de Matemática de 4°');
  await a.locator('[data-op]').first().click(); await a.waitForTimeout(1200);
  await shot(a, 'a5-alumna-4-practica-celular');
  // ---- Alumno de 3° en celular ----
  console.log('Alumno de 3° (celular)');
  const b = await abrir(browser, { ...devices['iPhone 13'] });
  await b.goto(APP + '#curso-' + cod3);
  await b.click('[data-pk] >> text=Dani'); await b.fill('#p1', '2468'); await b.fill('#p2', '2468'); await b.click('#fPin .btn');
  await b.waitForSelector('text=Estoy preparando tus ejercicios de 3° grado');
  check(await b.locator('nav [data-go=ing]').count() === 0, 'en 3° (sin Inglés) no aparece Inglés');
  await shot(b, 'a6-alumno-3-celular');
  await browser.close();
  check(errores.length === 0, 'sin errores en la consola' + (errores.length ? ': ' + errores.join(' | ') : ''));
  console.log(`\n${ok} comprobaciones correctas.`);
})().catch(e => { console.error(e.message); console.error('Errores de consola:', errores); process.exit(1); });
