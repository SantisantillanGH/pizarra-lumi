// Prueba de la etapa (b): contenidos por grado, diagnóstico por grado y repaso del grado anterior.
const T = require('./comun.cjs');
const { check, rpc, abrir, shot, alumnoEntra, preparar, errores } = T;
const R = Math.random().toString(36).slice(2, 6);
(async () => {
  const browser = await T.chromium.launch();
  for (const [g, ing, disp] of [[3, false, T.devices['iPhone 13']], [5, true, { viewport: { width: 1280, height: 860 } }], [6, true, T.devices['Pixel 7']]]) {
    console.log(`${g}° grado (${ing ? 'con' : 'sin'} Inglés, ${disp.viewport && disp.viewport.width > 1000 ? 'PC' : 'celular'})`);
    const P = await preparar('profe.b' + R, '2580', g, ing, ['Alumno' + g]);
    const p = await abrir(browser, disp);
    await alumnoEntra(p, P.curso.codigo, 'Alumno' + g, '3691');
    const nav = await p.locator('nav [data-go]').evaluateAll(b => b.map(x => x.dataset.go));
    check(nav.includes('ing') === ing, `Inglés ${ing ? 'aparece' : 'no aparece'} en el menú`);
    const intro = await p.locator('.hero').innerText();
    const n = +intro.match(/Son (\d+) preguntas/)[1];
    check(n >= 6, `diagnóstico de ${g}°: ${n} preguntas`);
    await p.click('[data-diag]');
    const vistas = new Set();
    for (let i = 0; i < n; i++) {
      await p.waitForSelector('.ex .kind');
      const kind = await p.locator('.ex .kind').innerText(); vistas.add(kind.split(' · ')[0]);
      if (i === 0) await shot(p, `b-diag-${g}`);
      await p.locator('[data-dg]').nth(i % 2).click();
    }
    check(ing ? vistas.has('Inglés') : !vistas.has('Inglés'), 'las materias del diagnóstico son: ' + [...vistas].join(', '));
    await p.waitForSelector('text=Tu avance por materia');
    for (const m of ['mat', 'len'].concat(ing ? ['ing'] : [])) {
      await p.click(`nav [data-go=${m}]`); await p.waitForSelector('.ex');
      const codes = await p.locator('h2:has-text("Mapa de habilidades") + p + .grid .code').allInnerTexts();
      const kind = await p.locator('.ex .kind').innerText();
      check(codes.length >= 6 && codes.every(c => c.startsWith(g + '-')) && kind.includes(` ${g}-`), `${m}: ve solo habilidades de ${g}° (${codes.length}) y el ejercicio es de ${g}° (${kind.split(' · ')[1].split(' ')[0]})`);
    }
    await shot(p, `b-practica-${g}`);
  }
  // Repaso: alumno de 5° trabado en fracciones
  console.log('Repaso de 4° para un alumno de 5° que se traba');
  const P = await preparar('profe.b' + R, '2580', 5, true, ['Trabado']);
  const s = await rpc('alumno_crear_clave', { p_alumno: P.alumnos.Trabado, p_pin: '3691' });
  const t = Date.now();
  await rpc('alumno_guardar', { p_token: s.token, p_estado: { diag: t, m: { '5-MAT-04': 15, '4-MAT-07': 20 }, hist: [1, 2, 3].map(i => ({ t: t - i, sk: '5-MAT-04', ok: false, tipo: 'mc' })) } });
  const p = await abrir(browser, T.devices['Pixel 7']);
  await alumnoEntra(p, P.curso.codigo, 'Trabado', '3691');
  await p.click('nav [data-go=mat]'); await p.waitForSelector('.ex');
  await p.click('[data-sk="5-MAT-04"]'); await p.waitForSelector('text=Lumi te propone repasar algo de 4° grado');
  check(await p.locator('.fbk + .grid [data-sk="4-MAT-07"]').count() === 1, 'le propone repasar 4-MAT-07 (Fracciones de uso frecuente)');
  await shot(p, 'b-repaso-propuesta');
  await p.click('.fbk + .grid [data-sk="4-MAT-07"]');
  await p.waitForFunction(() => document.querySelector('.ex .kind') && document.querySelector('.ex .kind').textContent.includes('4-MAT-07'));
  check(true, 'puede practicar la habilidad de 4° aunque es alumno de 5°');
  await p.click('#hint'); await p.waitForSelector('#chat .m.t >> nth=1');
  check((await p.locator('#chat .m.t').last().innerText()).length > 5, 'Lumi da pistas en el repaso');
  // La docente ve el repaso en la ficha del alumno
  const d = await abrir(browser, { viewport: { width: 1280, height: 860 } });
  await T.docente(d, 'profe.b' + R, '2580');
  await d.click('[data-go=cursos]');
  const fila = d.locator('.tx', { hasText: '5° A' }).locator('[data-cur]'); if (await fila.count()) await fila.click(); else await d.click('[data-go=curso]');
  await d.waitForSelector('text=Así viene 5° A');
  await d.locator('.st', { hasText: 'Trabado' }).locator('[data-al]').click();
  await d.waitForSelector('text=Repasos de grados anteriores');
  check(await d.locator('h2:has-text("Repasos") + .grid [data-sk="4-MAT-07"]').count() === 1, 'la docente ve el repaso de 4° en la ficha del alumno');
  await shot(d, 'b-docente-ficha-repaso');
  await browser.close();
  check(errores.length === 0, 'sin errores en la consola' + (errores.length ? ': ' + errores.join(' | ') : ''));
  console.log(`\n${T.ok} comprobaciones correctas.`);
})().catch(e => { console.error(e.message); console.error('Errores de consola:', errores); process.exit(1); });
