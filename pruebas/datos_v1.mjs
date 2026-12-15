// Carga datos como los de la versión 1 a través de las RPC (igual que la app).
// Uso: node pruebas/datos_v1.mjs [url_postgrest]
const U = process.argv[2] || 'http://localhost:3000';
const rpc = async (f, a) => { const r = await fetch(`${U}/rpc/${f}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(a) }); const t = await r.text(); if (!r.ok) throw new Error(f + ': ' + t); return t ? JSON.parse(t) : null; };
let d = await rpc('docente_entrar', { p_usuario: 'profe.v1', p_pin: '2580' });
if (d.error) d = await rpc('docente_registrar', { p_usuario: 'profe.v1', p_pin: '2580' });
const tk = d.token;
const c = await rpc('curso_guardar', { p_token: tk, p_id: null, p_division: 'B', p_turno: 'Tarde', p_escuela: 'EP N° 7' });
const cid = c.id || (await rpc('docente_cursos', { p_token: tk })).cursos[0].id;
await rpc('alumnos_agregar', { p_token: tk, p_curso: cid, p_nombres: ['Ana', 'Bruno', 'Carla'] });
const p = await rpc('curso_panel', { p_token: tk, p_curso: cid });
const ana = p.alumnos.find(a => a.nombre === 'Ana');
let s = await rpc('alumno_crear_clave', { p_alumno: ana.id, p_pin: '3691' });
if (s.error) s = await rpc('alumno_entrar', { p_alumno: ana.id, p_pin: '3691' });
const now = Date.now();
await rpc('alumno_guardar', { p_token: s.token, p_estado: {
  diag: now - 864e5, ult: now, pistas: 4,
  m: { 'MAT-01': 80, 'MAT-02': 65, 'MAT-03': 72, 'LEN-01': 90, 'LEN-06': 40, 'ING-02': 55, 'ING-04': 61 },
  hist: [{ t: now - 1000, sk: 'MAT-03', ok: true, h: 0, tipo: 'mc' }, { t: now, sk: 'LEN-06', ok: true, h: 1, tipo: 'dev' }],
  ultSk: ['LEN-06', 'MAT-03'], vistos: ['MAT-09||¿Cuántos lados tiene un hexágono?|6'],
  textos: [{ t: 1700000000000, sk: 'LEN-06', q: 'Escribí un cuento', txt: 'Un día el perro se perdió. Lo buscaron. Finalmente volvió. Fin.' }],
  tareas: {} } });
await rpc('texto_revisar', { p_token: tk, p_alumno: ana.id, p_t: 1700000000000, p_ok: true, p_comentario: 'Muy bien' });
await rpc('tarea_crear', { p_token: tk, p_curso: cid, p_titulo: 'Leyenda del ceibo', p_datos: { tipo: 'texto', url: '', archivo: '', texto: 'Texto…', items: [{ q: '¿Qué palabra falta?', o: ['a', 'b'], a: 0, h: ['x', 'y', 'z'] }] } });
await rpc('alerta_crear', { p_token: s.token, p_texto: 'Revisar en persona un texto.' });
console.log('Datos v1 cargados. Curso', c.codigo || cid);
