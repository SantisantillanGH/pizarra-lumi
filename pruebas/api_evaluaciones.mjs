// Prueba las reglas de las evaluaciones directamente contra las funciones de la base.
// Uso: node pruebas/api_evaluaciones.mjs [url] [clave] [--local]
// --local permite adelantar el reloj de una entrega con psql (solo en la base local).
import { execSync } from 'child_process';
const U = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, ''), K = process.argv[3] || 'local', LOCAL = process.argv.includes('--local');
const rpc = async (f, a) => { const r = await fetch(`${U}/rest/v1/rpc/${f}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K }, body: JSON.stringify(a) }); const t = await r.text(); return { ok: r.ok, j: t ? JSON.parse(t) : null }; };
const ok = async (f, a) => { const r = await rpc(f, a); if (!r.ok) throw new Error(f + ': ' + JSON.stringify(r.j)); return r.j; };
let n = 0; const check = (c, m) => { if (!c) throw new Error('FALLÓ: ' + m); n++; console.log('  ✓ ' + m); };
const R = Math.random().toString(36).slice(2, 7);
const sql = q => execSync(`psql -h /tmp -p 54329 -U postgres -Atqc "${q}"`).toString().trim();
const iso = ms => new Date(Date.now() + ms).toISOString();

const doc = await ok('docente_registrar', { p_usuario: 'eval' + R, p_pin: '2580' });
const curso = await ok('curso_guardar', { p_token: doc.token, p_id: null, p_division: 'A', p_turno: 'Tarde', p_escuela: 'E' + R, p_grado: 5, p_ingles: true });
await ok('alumnos_agregar', { p_token: doc.token, p_curso: curso.id, p_nombres: ['Uno', 'Dos', 'Tres'] });
const al = Object.fromEntries((await ok('curso_panel', { p_token: doc.token, p_curso: curso.id })).alumnos.map(a => [a.nombre, a.id]));
const tk = {}; for (const [nm, id] of Object.entries(al)) tk[nm] = (await ok('alumno_crear_clave', { p_alumno: id, p_pin: '3691' })).token;
const P = Array.from({ length: 10 }, (_, i) => ({ id: 'q' + i, tipo: 'mc', q: `¿${i} + 1?`, o: [String(i + 1), String(i + 2), String(i + 3), String(i)], a: 0, puntos: 1, sk: '5-MAT-02' }));
P.push({ id: 'd1', tipo: 'dev', q: 'Explicá cómo sumaste.', puntos: 2 });
const guardar = (extra) => ok('evaluacion_guardar', Object.assign({ p_token: doc.token, p_curso: curso.id, p_id: null, p_titulo: 'Prueba ' + R, p_materia: 'mat', p_preguntas: P, p_abre: iso(-60e3), p_cierra: iso(3600e3), p_minutos: 30, p_mezclar: true, p_publicada: true }, extra));

console.log('Validaciones al crear');
check((await guardar({ p_cierra: iso(-120e3) })).error === 'fechas', 'rechaza cierre anterior a la apertura');
check((await guardar({ p_preguntas: [] })).error === 'sin_preguntas', 'rechaza evaluación sin preguntas');
check((await guardar({ p_preguntas: Array.from({ length: 51 }, (_, i) => ({ ...P[0], id: 'x' + i })) })).error === 'demasiadas', 'rechaza más de 50 preguntas');
check((await guardar({ p_preguntas: [{ ...P[0], a: 9 }] })).error === 'pregunta_invalida', 'rechaza respuesta correcta fuera de las opciones');
check((await guardar({ p_preguntas: [{ ...P[0], q: 'x'.repeat(700) }] })).error === 'pregunta_invalida', 'rechaza consignas demasiado largas');
const otro = await ok('docente_registrar', { p_usuario: 'otro' + R, p_pin: '2580' });
check(!(await rpc('evaluacion_guardar', { p_token: otro.token, p_curso: curso.id, p_id: null, p_titulo: 'x', p_materia: 'mat', p_preguntas: P, p_abre: iso(0), p_cierra: iso(1e6), p_minutos: null, p_mezclar: true, p_publicada: true })).ok, 'otra docente no puede crear evaluaciones en este curso');

console.log('Apertura y cierre');
const futura = await guardar({ p_abre: iso(3600e3), p_cierra: iso(7200e3), p_titulo: 'Futura' });
check((await ok('evaluacion_iniciar', { p_token: tk.Uno, p_eval: futura.id })).error === 'no_abrio', 'antes de la apertura no se puede empezar');
const borrador = await guardar({ p_publicada: false, p_titulo: 'Borrador' });
check((await ok('evaluacion_iniciar', { p_token: tk.Uno, p_eval: borrador.id })).error === 'no_existe', 'una evaluación sin publicar no se puede abrir');
const lista = await ok('alumno_evaluaciones', { p_token: tk.Uno });
check(lista.some(e => e.id === futura.id && e.estado === 'proxima') && !lista.some(e => e.id === borrador.id), 'el alumno ve la próxima y no ve el borrador');

console.log('Intento, orden y corrección');
const ev = await guardar({});
const i1 = await ok('evaluacion_iniciar', { p_token: tk.Uno, p_eval: ev.id }), i2 = await ok('evaluacion_iniciar', { p_token: tk.Dos, p_eval: ev.id });
check(!JSON.stringify(i1).includes('"a"') && !JSON.stringify(i1).includes('puntos'), 'al alumno no le llegan las respuestas correctas');
check(i1.resta > 1700 && i1.resta <= 1800, 'tiempo restante calculado por la base: ' + i1.resta + ' s');
check(i1.preguntas.map(q => q.id).join() !== i2.preguntas.map(q => q.id).join() || i1.preguntas.map(q => q.o && q.o.join()).join() !== i2.preguntas.map(q => q.o && q.o.join()).join(), 'cada alumno recibe preguntas y opciones en distinto orden');
const again = await ok('evaluacion_iniciar', { p_token: tk.Uno, p_eval: ev.id });
check(again.preguntas.map(q => q.id + (q.o || []).join()).join() === i1.preguntas.map(q => q.id + (q.o || []).join()).join(), 'si recarga la página, retoma el mismo intento con el mismo orden');
// Uno contesta 7 bien de 10 y escribe el desarrollo
const resp = {}; i1.preguntas.forEach((q, k) => { if (q.tipo === 'dev') resp[q.id] = 'Sumé uno a cada número.'; else { const orig = P.find(p => p.id === q.id); const right = q.o.indexOf(orig.o[0]); resp[q.id] = k < 7 ? right : (right + 1) % q.o.length; } });
const correctas = i1.preguntas.filter((q, k) => q.tipo === 'mc' && k < 7).length;
await ok('evaluacion_responder', { p_token: tk.Uno, p_eval: ev.id, p_respuestas: resp, p_fin: false });
const ret = await ok('evaluacion_iniciar', { p_token: tk.Uno, p_eval: ev.id });
check(ret.preguntas.every(q => JSON.stringify(q.r) === JSON.stringify(resp[q.id])), 'las respuestas guardadas vuelven en el orden que ve el alumno');
check((await ok('evaluacion_responder', { p_token: tk.Uno, p_eval: ev.id, p_respuestas: resp, p_fin: true })).ok, 'entrega');
check((await ok('evaluacion_iniciar', { p_token: tk.Uno, p_eval: ev.id })).error === 'ya_entregada', 'un solo intento: no puede volver a empezar');
check((await ok('evaluacion_responder', { p_token: tk.Uno, p_eval: ev.id, p_respuestas: resp, p_fin: true })).error === 'ya_entregada', 'un solo intento: no puede cambiar respuestas después de entregar');
let l1 = (await ok('alumno_evaluaciones', { p_token: tk.Uno })).find(e => e.id === ev.id);
check(l1.estado === 'entregada' && l1.nota == null, 'con desarrollo pendiente, el alumno ve "entregada" sin nota');
check(!(await rpc('evaluacion_resultados', { p_token: otro.token, p_eval: ev.id })).ok, 'otra docente no puede ver los resultados');
let res = await ok('evaluacion_resultados', { p_token: doc.token, p_eval: ev.id });
const e1 = res.entregas.find(x => x.nombre === 'Uno');
check(+e1.puntos === correctas && +e1.total === 12 && !e1.corregida, `nota automática de lo cerrado: ${e1.puntos} de ${e1.total} puntos (desarrollo pendiente)`);
const c = await ok('evaluacion_corregir', { p_token: doc.token, p_entrega: e1.id, p_manual: { d1: 2, q0: 5 } });
check(c.corregida && +c.puntos === correctas + 2 && +c.nota === Math.round(10 * (correctas + 2) / 12 * 10) / 10, `la docente puntúa el desarrollo: nota ${c.nota} (y no puede tocar el puntaje de una pregunta cerrada)`);
l1 = (await ok('alumno_evaluaciones', { p_token: tk.Uno })).find(e => e.id === ev.id);
check(l1.estado === 'corregida' && +l1.nota === +c.nota, 'el alumno ve su nota una vez corregida');
check((await ok('evaluacion_guardar', { p_token: doc.token, p_curso: curso.id, p_id: ev.id, p_titulo: 'x', p_materia: 'mat', p_preguntas: P.slice(1), p_abre: ev.abre, p_cierra: ev.cierra, p_minutos: 30, p_mezclar: true, p_publicada: true })).error === 'con_entregas', 'no se pueden cambiar las preguntas cuando ya hay entregas');

if (LOCAL) {
  console.log('Tiempo límite y cierre (base local: se adelanta el reloj de la entrega)');
  sql(`update entregas set inicio = now() - interval '31 minutes' where evaluacion_id = '${ev.id}' and alumno_id = '${al.Dos}'`);
  check((await ok('evaluacion_responder', { p_token: tk.Dos, p_eval: ev.id, p_respuestas: {}, p_fin: false })).error === 'tiempo', 'pasado el tiempo límite no acepta respuestas');
  check((await ok('evaluacion_iniciar', { p_token: tk.Dos, p_eval: ev.id })).error === 'ya_entregada', 'y la entrega queda cerrada');
  sql(`update evaluaciones set abre = now() - interval '2 hours', cierra = now() - interval '1 minute' where id = '${ev.id}'`);
  check((await ok('evaluacion_iniciar', { p_token: tk.Tres, p_eval: ev.id })).error === 'cerrada', 'después del cierre no se puede empezar');
  res = await ok('evaluacion_resultados', { p_token: doc.token, p_eval: ev.id });
  check(res.entregas.length === 2 && res.entregas.every(x => x.fin), 'resultados: 2 entregas cerradas (Tres no la hizo)');
}
console.log(`\n${n} comprobaciones correctas.`);
