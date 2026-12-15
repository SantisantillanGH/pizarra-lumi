// Prueba de la etapa (c): evaluaciones de punta a punta en Chromium (PC y celular).
// Con LUMI_LOCAL=1 adelanta el reloj de una entrega con psql para probar el tiempo límite.
const T = require('./comun.cjs');
const { check, rpc, abrir, shot, alumnoEntra, preparar, errores } = T;
const { execSync } = require('child_process');
const fs = require('fs');
const R = Math.random().toString(36).slice(2, 6), U = 'profe.c' + R;
(async () => {
  const browser = await T.chromium.launch();
  const P = await preparar(U, '2580', 5, true, ['Abril', 'Benja', 'Ciro']);
  for (const n of ['Abril', 'Benja']) await rpc('alumno_crear_clave', { p_alumno: P.alumnos[n], p_pin: '3691' });
  // ---- Docente arma la evaluación (PC) ----
  console.log('Docente arma y publica (PC)');
  const d = await abrir(browser, { viewport: { width: 1280, height: 860 }, acceptDownloads: true });
  await T.docente(d, U, '2580');
  await d.click('nav [data-go=evaluaciones]'); await d.waitForSelector('#evG');
  await d.selectOption('#evM', 'mat'); await d.fill('#evN', '6'); await d.click('#evG .btn');
  await d.waitForSelector('#evq-5');
  const sk = await d.locator('#evPrev .tx small').allInnerTexts();
  check((await d.locator('#evPrev .tx').count()) === 6 && sk.every(x => /5-MAT-\d\d/.test(x)), 'la app arma 6 preguntas del banco de 5° (habilidades: ' + [...new Set(sk.map(x => x.match(/5-MAT-\d\d/)[0]))].join(', ') + ')');
  await d.click('[data-evqx="0"]');
  check((await d.locator('#evPrev .tx').count()) === 5, 'quitar una pregunta');
  await d.click('[data-evqe="0"]'); await d.fill('#evqq', 'Pregunta editada: ¿cuánto es 2 + 2?');
  for (const [j, v] of [[0, '4'], [1, '5'], [2, '22'], [3, '']]) await d.fill('#evqo' + j, v);
  await d.check('[name=evqa][value="0"]'); await d.click('#evqb');
  check(await d.locator('#evq-0 >> text=Pregunta editada').count() === 1, 'editar una pregunta y sus opciones');
  await d.check('[name=evqt][value=dev]'); await d.fill('#evqq', 'Explicá con tus palabras qué es una fracción equivalente.'); await d.click('#evqb');
  check(await d.locator('#evq-5 >> text=Para desarrollar').count() === 1, 'agregar una pregunta propia para desarrollar');
  await d.fill('#evT', 'Evaluación de 5° ' + R); await d.fill('#evMin', '10');
  await shot(d, 'c1-docente-revisa');
  await d.click('[data-evpub="1"]'); await d.waitForSelector('text=Evaluaciones del curso');
  await d.waitForSelector(`.tx:has-text("Evaluación de 5° ${R}") >> text=Abierta`);
  check(true, 'evaluación publicada y abierta');
  // Borrador desde texto
  await d.check('[name=evk][value=sub]');
  await d.fill('#evTx', 'El hornero construye su nido con barro y paja durante varias semanas de trabajo. El nido tiene forma de horno y una entrada lateral que protege a los pichones del viento frío. Los horneros suelen vivir en pareja y defienden su territorio con cantos muy fuertes. Muchas familias del campo consideran que el hornero trae buena suerte a la casa. En la Argentina fue elegido como ave nacional por votación de los estudiantes.');
  await d.click('#evS .btn'); await d.waitForSelector('#evq-0');
  check((await d.locator('#evPrev .tx').count()) >= 2, 'desde un texto, la app propone preguntas automáticas: ' + (await d.locator('#evPrev .tx').count()));
  await d.fill('#evT', 'Borrador ' + R); await d.click('[data-evpub="0"]'); await d.waitForSelector(`.tx:has-text("Borrador ${R}") >> text=Borrador`);
  check(true, 'guardada como borrador');
  // Próxima (abre mañana) creada por API
  await rpc('evaluacion_guardar', { p_token: P.tk, p_curso: P.curso.id, p_id: null, p_titulo: 'Próxima ' + R, p_materia: 'len', p_preguntas: [{ id: 'a', tipo: 'mc', q: '¿Sí?', o: ['Sí', 'No'], a: 0, puntos: 1 }], p_abre: new Date(Date.now() + 864e5).toISOString(), p_cierra: new Date(Date.now() + 2 * 864e5).toISOString(), p_minutos: null, p_mezclar: true, p_publicada: true });
  // ---- Alumnos (celular) ----
  console.log('Abril hace la evaluación (celular)');
  const a = await abrir(browser, T.devices['Pixel 7']);
  await alumnoEntra(a, P.curso.codigo, 'Abril', '3691');
  const ban = await a.locator('.task').allInnerTexts();
  check(ban.some(x => x.includes('Evaluación de 5° ' + R)) && ban.some(x => x.includes('Próxima ' + R) && x.includes('abre el')) && !ban.some(x => x.includes('Borrador')), 'en el inicio ve la evaluación abierta y la próxima (sin botón), y no ve el borrador');
  check(await a.locator('[data-evi]').count() === 1, 'solo la abierta tiene botón para empezar');
  await shot(a, 'c2-alumna-inicio');
  await a.click('[data-evi]'); await a.click('[data-evgo]'); await a.waitForSelector('#exClock');
  check(!(await a.locator('#fab').isVisible()) && !(await a.locator('#tutor').isVisible()), 'durante la evaluación la tutora Lumi está desactivada');
  const reloj = await a.locator('#exClock').innerText();
  check(/^(09|10):\d\d$/.test(reloj), 'muestra el tiempo límite: ' + reloj);
  const ordenA = await a.locator('.ex h3').allInnerTexts();
  const nq = ordenA.length;
  // responde las de opción múltiple con la primera opción, menos la última
  const mcs = await a.locator('.ex:has(.opts)').count();
  for (let i = 0; i < mcs - 1; i++) await a.locator('.ex:has(.opts)').nth(i).locator('[data-ea]').first().click();
  await a.fill('[data-et]', 'Son fracciones que valen lo mismo, como 1/2 y 2/4.');
  await a.waitForSelector('text=Respuestas guardadas.');
  check((await a.locator('#exCount').innerText()) === `${mcs} de ${nq}`, 'el contador cuenta también la respuesta escrita: ' + await a.locator('#exCount').innerText());
  await shot(a, 'c3-alumna-examen');
  await a.click('[data-exsal]'); await a.waitForSelector('[data-evi]:has-text("Seguir")');
  check(true, 'puede salir y aparece "Seguir"');
  await a.click('[data-evi]'); await a.click('[data-evgo]'); await a.waitForSelector('#exClock');
  check((await a.locator('.ex h3').allInnerTexts()).join() === ordenA.join() && (await a.locator('[aria-pressed=true]').count()) === mcs - 1 && (await a.inputValue('[data-et]')).startsWith('Son fracciones'), 'al volver, retoma el mismo orden y sus respuestas');
  await a.click('[data-evend]'); await a.waitForSelector('text=Te falta responder 1 pregunta');
  check(true, 'al entregar avisa que falta 1 pregunta');
  await a.click('[data-evendok]'); await a.waitForSelector('text=Entregaste tu evaluación');
  await a.click('[data-go=inicio]'); await a.waitForSelector('text=Tus evaluaciones');
  check(await a.locator('[data-evi]').count() === 0 && await a.locator('text=Tu docente la está corrigiendo').count() === 1, 'un solo intento: ya no puede volver a empezarla; ve "la está corrigiendo"');
  console.log('Benja empieza y se le termina el tiempo (celular)');
  const b = await abrir(browser, T.devices['iPhone 13']);
  await alumnoEntra(b, P.curso.codigo, 'Benja', '3691');
  await b.click('[data-evi]'); await b.click('[data-evgo]'); await b.waitForSelector('#exClock');
  const ordenB = await b.locator('.ex h3').allInnerTexts();
  const opA = await a.evaluate(() => 0); // (Abril ya entregó)
  check(ordenB.join() !== ordenA.join() || nq < 3, 'Benja ve las preguntas en otro orden que Abril');
  await b.locator('[data-ea]').first().click(); await b.waitForSelector('text=Respuestas guardadas.');
  if (process.env.LUMI_LOCAL) {
    execSync(`psql -h /tmp -p 54329 -U postgres -qc "update entregas set inicio = now() - interval '11 minutes' where alumno_id = '${P.alumnos.Benja}'"`);
    await b.locator('.ex:has(.opts)').nth(1).locator('[data-ea]').first().click();
    await b.waitForSelector('text=Tu evaluación se entregó con lo que respondiste', { timeout: 15000 });
    check(true, 'pasado el tiempo límite, la evaluación se entrega sola');
    await shot(b, 'c4-alumno-tiempo');
  } else {
    await b.click('[data-evend]'); await b.click('[data-evendok]'); await b.waitForSelector('text=Entregaste tu evaluación');
  }
  // ---- Docente: resultados ----
  console.log('Docente ve resultados, corrige y descarga (PC)');
  await d.click('nav [data-go=evaluaciones]');
  await d.locator(`.tx:has-text("Evaluación de 5° ${R}")`).locator('[data-evres]').click();
  await d.waitForSelector('text=Por alumno');
  const kp = await d.locator('.kpis').innerText();
  check(/2 \/ 3\s*entregaron/.test(kp) && /1\s*respuestas para corregir/.test(kp), 'resultados: 2 de 3 entregaron y 1 respuesta para corregir');
  check(await d.locator('.tx:has-text("Ciro") >> text=No la empezó').count() === 1, 'Ciro figura sin entregar');
  check(await d.locator('h2:has-text("Por habilidad") + .grid .sk').count() >= 1, 'detalle por habilidad');
  const fila = d.locator('.tx', { hasText: 'Abril' });
  await fila.locator('[data-evver]').click();
  const ptsAntes = (await fila.innerText()).match(/(\d+(?:\.\d+)?) de (\d+) puntos/);
  // La primera opción de cada pregunta: calculamos lo esperado desde los datos
  await fila.locator('[data-evm]').fill('2'); await fila.locator('[data-evcor]').click();
  await d.waitForSelector('.tx:has-text("Abril") >> text=/Nota \\d/');
  const txt = await d.locator('.tx', { hasText: 'Abril' }).innerText();
  const m = txt.match(/Nota ([\d,]+) · ([\d.]+) de (\d+) puntos/);
  check(m && +m[2] === +ptsAntes[1] + 2 && +m[1].replace(',', '.') === Math.round(10 * m[2] / m[3] * 10) / 10, `la nota se recalcula al puntuar el desarrollo: ${m[1]} (${m[2]} de ${m[3]} puntos)`);
  const prom = (await d.locator('.kpis').innerText()).match(/([\d,]+)\s*promedio del curso/);
  check(!!prom, 'muestra el promedio del curso: ' + (prom && prom[1]));
  await shot(d, 'c5-docente-resultados');
  const [dl] = await Promise.all([d.waitForEvent('download'), d.click('[data-evcsv]')]);
  const csv = fs.readFileSync(await dl.path(), 'utf8');
  check(/^\ufeff?Alumno;Estado;Puntos;Total;Nota;P1/.test(csv) && csv.includes('Abril;Corregida') && csv.includes('Ciro;Sin entregar') && csv.includes(m[1]), 'CSV descargado con alumnos, estado, nota y cada pregunta (' + dl.suggestedFilename() + ')'); check(/\.csv$/.test(dl.suggestedFilename()), 'el archivo se llama ' + dl.suggestedFilename());
  // ---- Abril ve su nota ----
  await a.reload(); await a.waitForSelector('text=Tus evaluaciones');
  check((await a.locator('.tx', { hasText: 'Evaluación de 5° ' + R }).innerText()).includes('Nota: ' + m[1]), 'Abril ve su nota: ' + m[1]);
  await shot(a, 'c6-alumna-nota');
  await browser.close();
  check(errores.length === 0, 'sin errores en la consola' + (errores.length ? ': ' + errores.join(' | ') : ''));
  console.log(`\n${T.ok} comprobaciones correctas.`);
})().catch(e => { console.error(e.message); console.error('Errores de consola:', errores); process.exit(1); });
