-- =====================================================================
-- Pizarra Lumi · migración a la versión 2
-- Se ejecuta DESPUÉS de schema.sql (Supabase > SQL Editor > New query > Run).
--
-- * Se puede ejecutar más de una vez: solo agrega columnas, tablas y funciones,
--   y reemplaza funciones por versiones compatibles.
-- * No borra ni modifica datos existentes. Los cursos que ya existen quedan en
--   4° grado con Inglés activado, y el avance de los alumnos no se toca.
-- * La versión 1 de la app sigue funcionando con la base migrada.
-- =====================================================================

-- ---------- 1. Grado e Inglés por curso ----------
alter table public.cursos add column if not exists grado  smallint not null default 4;
alter table public.cursos add column if not exists ingles boolean  not null default true;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'cursos_grado_rango') then
    alter table public.cursos add constraint cursos_grado_rango check (grado between 3 and 6);
  end if;
end $$;

-- ---------- 2. Copia de respaldo del avance de la versión 1 ----------
-- Guarda el estado de cada alumno tal como estaba la primera vez que se corre
-- la migración. Las siguientes ejecuciones no la pisan.
create table if not exists public.respaldo_v1_alumnos (
  alumno_id uuid primary key references public.alumnos(id) on delete cascade,
  estado    jsonb not null,
  copiado   timestamptz not null default now()
);
alter table public.respaldo_v1_alumnos enable row level security;
revoke all on public.respaldo_v1_alumnos from anon, authenticated;
insert into public.respaldo_v1_alumnos(alumno_id, estado)
  select id, estado from public.alumnos
  on conflict (alumno_id) do nothing;

-- ---------- 3. Funciones ----------
create or replace function public._curso_json(c public.cursos) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object('id', c.id, 'div', c.division, 'turno', c.turno, 'escuela', c.escuela, 'codigo', c.codigo,
    'grado', c.grado, 'ingles', c.ingles,
    'alumnos', (select count(*) from alumnos where curso_id = c.id))
$$;

create or replace function public.docente_cursos(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare d uuid := _docente(p_token);
begin
  return jsonb_build_object('usuario', (select usuario from docentes where id = d),
    'cursos', coalesce((select jsonb_agg(_curso_json(c) order by c.grado, c.division, c.turno) from cursos c where c.docente_id = d), '[]'::jsonb));
end $$;

-- Versión 2: crear o editar un curso con grado e Inglés.
-- (La de 5 parámetros de la versión 1 queda igual para no romperla.)
create or replace function public.curso_guardar(p_token text, p_id uuid, p_division text, p_turno text, p_escuela text,
  p_grado int, p_ingles boolean) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare d uuid := _docente(p_token); c cursos; e text := left(coalesce(trim(p_escuela), ''), 60);
begin
  if p_grado is null or p_grado not between 3 and 6 then return jsonb_build_object('error', 'grado_invalido'); end if;
  if p_division !~ '^[A-H]$' or p_turno not in ('Mañana','Tarde','Vespertino','Jornada completa') then
    return jsonb_build_object('error', 'datos_invalidos');
  end if;
  if exists (select 1 from cursos where docente_id = d and grado = p_grado and division = p_division and turno = p_turno
             and escuela = e and id is distinct from p_id) then
    return jsonb_build_object('error', 'curso_repetido');
  end if;
  if (select count(*) from cursos where docente_id = d) >= 30 and p_id is null then
    return jsonb_build_object('error', 'demasiados');
  end if;
  if p_id is null then
    insert into cursos(docente_id, division, turno, escuela, codigo, grado, ingles)
      values (d, p_division, p_turno, e, _codigo(), p_grado, coalesce(p_ingles, p_grado >= 4)) returning * into c;
  else
    update cursos set division = p_division, turno = p_turno, escuela = e, grado = p_grado, ingles = coalesce(p_ingles, ingles)
      where id = p_id and docente_id = d returning * into c;
    if c.id is null then raise exception 'sin_permiso'; end if;
  end if;
  return _curso_json(c);
end $$;

-- ---------- 4. Permisos de lo nuevo ----------
revoke execute on function public.curso_guardar(text, uuid, text, text, text, int, boolean) from public;
grant execute on function public.curso_guardar(text, uuid, text, text, text, int, boolean) to anon, authenticated;
revoke execute on function public._curso_json(public.cursos) from public, anon, authenticated;

-- =====================================================================
-- 5. Evaluaciones
--  * Las preguntas con sus respuestas correctas quedan en la base: el alumno
--    nunca las recibe. La corrección automática se hace acá.
--  * Apertura, cierre, tiempo límite e intento único los controla la base
--    con su propio reloj (now()), no el del equipo del alumno.
-- =====================================================================
create table if not exists public.evaluaciones (
  id        uuid primary key default gen_random_uuid(),
  curso_id  uuid not null references public.cursos(id) on delete cascade,
  titulo    text not null check (char_length(titulo) between 1 and 80),
  materia   text not null default '' check (materia in ('', 'mat', 'len', 'ing')),
  preguntas jsonb not null default '[]'::jsonb check (jsonb_typeof(preguntas) = 'array' and jsonb_array_length(preguntas) <= 50),
  abre      timestamptz not null,
  cierra    timestamptz not null,
  minutos   int check (minutos between 1 and 300),
  mezclar   boolean not null default true,
  publicada boolean not null default false,
  creada    timestamptz not null default now(),
  check (cierra > abre)
);
create index if not exists evaluaciones_curso on public.evaluaciones (curso_id);

create table if not exists public.entregas (
  id            uuid primary key default gen_random_uuid(),
  evaluacion_id uuid not null references public.evaluaciones(id) on delete cascade,
  alumno_id     uuid not null references public.alumnos(id) on delete cascade,
  inicio        timestamptz not null default now(),
  fin           timestamptz,
  orden         jsonb not null default '[]'::jsonb,
  respuestas    jsonb not null default '{}'::jsonb,
  manual        jsonb not null default '{}'::jsonb,
  puntos        numeric,
  total         numeric,
  nota          numeric,
  corregida     boolean not null default false,
  unique (evaluacion_id, alumno_id)
);
alter table public.evaluaciones enable row level security;
alter table public.entregas     enable row level security;
revoke all on public.evaluaciones, public.entregas from anon, authenticated;

-- Momento en que vence una entrega: el cierre o el tiempo límite, lo que pase antes.
create or replace function public._vence(e public.evaluaciones, n public.entregas) returns timestamptz
language sql stable as $$
  select least(e.cierra, case when e.minutos is null then e.cierra else n.inicio + make_interval(mins => e.minutos) end)
$$;

-- Corrige una entrega: preguntas cerradas automáticamente, abiertas con el puntaje de la docente.
create or replace function public._corregir(p_entrega uuid) returns void
language plpgsql set search_path = public as $$
declare e evaluaciones; n entregas; q jsonb; pts numeric := 0; tot numeric := 0; pend boolean := false; v numeric;
begin
  select * into n from entregas where id = p_entrega;
  select * into e from evaluaciones where id = n.evaluacion_id;
  for q in select * from jsonb_array_elements(e.preguntas) loop
    v := coalesce((q->>'puntos')::numeric, 1); tot := tot + v;
    if q->>'tipo' = 'dev' then
      if n.manual ? (q->>'id') then pts := pts + least(v, greatest(0, (n.manual->>(q->>'id'))::numeric));
      elsif coalesce(n.respuestas->>(q->>'id'), '') <> '' then pend := true; end if;
    elsif n.respuestas->>(q->>'id') = q->>'a' then pts := pts + v;
    end if;
  end loop;
  update entregas set puntos = pts, total = tot, corregida = not pend,
    nota = case when tot > 0 then round(10 * pts / tot, 1) else 0 end where id = p_entrega;
end $$;

-- Cierra las entregas vencidas que el alumno no llegó a entregar.
create or replace function public._cerrar_vencidas(p_eval uuid) returns void
language plpgsql set search_path = public as $$
declare r record;
begin
  for r in select n.id, _vence(e, n) v from entregas n join evaluaciones e on e.id = n.evaluacion_id
           where n.evaluacion_id = p_eval and n.fin is null loop
    if r.v < now() then update entregas set fin = r.v where id = r.id; perform _corregir(r.id); end if;
  end loop;
end $$;

create or replace function public._eval_json(e public.evaluaciones, con_preguntas boolean) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object('id', e.id, 'curso', e.curso_id, 'titulo', e.titulo, 'materia', e.materia,
    'abre', e.abre, 'cierra', e.cierra, 'minutos', e.minutos, 'mezclar', e.mezclar, 'publicada', e.publicada,
    'n', jsonb_array_length(e.preguntas), 'creada', e.creada,
    'entregas', (select count(*) from entregas n where n.evaluacion_id = e.id and n.fin is not null))
  || case when con_preguntas then jsonb_build_object('preguntas', e.preguntas) else '{}'::jsonb end
$$;

-- ---------- Docente ----------
create or replace function public.evaluacion_guardar(p_token text, p_curso uuid, p_id uuid, p_titulo text, p_materia text,
  p_preguntas jsonb, p_abre timestamptz, p_cierra timestamptz, p_minutos int, p_mezclar boolean, p_publicada boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e evaluaciones; q jsonb; ids text[] := '{}';
begin
  perform _mi_curso(p_token, p_curso);
  if p_id is not null and not exists (select 1 from evaluaciones where id = p_id and curso_id = p_curso) then raise exception 'sin_permiso'; end if;
  if octet_length(coalesce(p_preguntas, '[]')::text) > 150000 then return jsonb_build_object('error', 'muy_grande'); end if;
  if jsonb_typeof(p_preguntas) <> 'array' or jsonb_array_length(p_preguntas) = 0 then return jsonb_build_object('error', 'sin_preguntas'); end if;
  if jsonb_array_length(p_preguntas) > 50 then return jsonb_build_object('error', 'demasiadas'); end if;
  if coalesce(trim(p_titulo), '') = '' then return jsonb_build_object('error', 'sin_titulo'); end if;
  if p_abre is null or p_cierra is null or p_cierra <= p_abre then return jsonb_build_object('error', 'fechas'); end if;
  if p_minutos is not null and p_minutos not between 1 and 300 then return jsonb_build_object('error', 'minutos'); end if;
  for q in select * from jsonb_array_elements(p_preguntas) loop
    if coalesce(q->>'id', '') = '' or q->>'id' = any(ids) or q->>'tipo' not in ('mc', 'dev')
       or char_length(coalesce(q->>'q', '')) not between 1 and 600 or char_length(coalesce(q->>'text', '')) > 3000
       or coalesce((q->>'puntos')::numeric, 1) not between 0 and 100
       or (q->>'tipo' = 'mc' and (jsonb_typeof(q->'o') <> 'array' or jsonb_array_length(q->'o') not between 2 and 6
            or (q->>'a')::int not between 0 and jsonb_array_length(q->'o') - 1)) then
      return jsonb_build_object('error', 'pregunta_invalida', 'q', left(q->>'q', 60));
    end if;
    ids := ids || (q->>'id');
  end loop;
  if p_id is null then
    if (select count(*) from evaluaciones where curso_id = p_curso) >= 100 then return jsonb_build_object('error', 'demasiadas_evaluaciones'); end if;
    insert into evaluaciones(curso_id, titulo, materia, preguntas, abre, cierra, minutos, mezclar, publicada)
      values (p_curso, left(trim(p_titulo), 80), coalesce(p_materia, ''), p_preguntas, p_abre, p_cierra, p_minutos, coalesce(p_mezclar, true), coalesce(p_publicada, false))
      returning * into e;
  else
    select * into e from evaluaciones where id = p_id;
    if exists (select 1 from entregas where evaluacion_id = p_id) and (e.preguntas <> p_preguntas or e.abre <> p_abre or e.minutos is distinct from p_minutos or e.mezclar <> p_mezclar) then
      return jsonb_build_object('error', 'con_entregas');
    end if;
    update evaluaciones set titulo = left(trim(p_titulo), 80), materia = coalesce(p_materia, ''), preguntas = p_preguntas, abre = p_abre,
      cierra = p_cierra, minutos = p_minutos, mezclar = coalesce(p_mezclar, true), publicada = coalesce(p_publicada, false)
      where id = p_id returning * into e;
  end if;
  return _eval_json(e, true);
end $$;

create or replace function public.evaluacion_borrar(p_token text, p_eval uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _mi_curso(p_token, (select curso_id from evaluaciones where id = p_eval));
  delete from evaluaciones where id = p_eval;
end $$;

create or replace function public.docente_evaluaciones(p_token text, p_curso uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e uuid;
begin
  perform _mi_curso(p_token, p_curso);
  for e in select id from evaluaciones where curso_id = p_curso loop perform _cerrar_vencidas(e); end loop;
  return coalesce((select jsonb_agg(_eval_json(v, true) order by v.abre desc) from evaluaciones v where v.curso_id = p_curso), '[]'::jsonb);
end $$;

create or replace function public.evaluacion_resultados(p_token text, p_eval uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e evaluaciones;
begin
  select * into e from evaluaciones where id = p_eval;
  perform _mi_curso(p_token, e.curso_id);
  perform _cerrar_vencidas(p_eval);
  return jsonb_build_object('evaluacion', _eval_json(e, true), 'ahora', now(),
    'entregas', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'alumno', n.alumno_id, 'nombre', a.nombre, 'inicio', n.inicio, 'fin', n.fin,
      'respuestas', n.respuestas, 'manual', n.manual, 'puntos', n.puntos, 'total', n.total, 'nota', n.nota, 'corregida', n.corregida) order by lower(a.nombre))
      from entregas n join alumnos a on a.id = n.alumno_id where n.evaluacion_id = p_eval), '[]'::jsonb));
end $$;

create or replace function public.evaluacion_corregir(p_token text, p_entrega uuid, p_manual jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n entregas; e evaluaciones; k text; m jsonb := '{}'::jsonb;
begin
  select * into n from entregas where id = p_entrega;
  select * into e from evaluaciones where id = n.evaluacion_id;
  perform _mi_curso(p_token, e.curso_id);
  if n.fin is null then return jsonb_build_object('error', 'sin_entregar'); end if;
  if jsonb_typeof(p_manual) <> 'object' or octet_length(p_manual::text) > 5000 then return jsonb_build_object('error', 'invalido'); end if;
  for k in select jsonb_object_keys(p_manual) loop
    if exists (select 1 from jsonb_array_elements(e.preguntas) q where q->>'id' = k and q->>'tipo' = 'dev')
       and jsonb_typeof(p_manual->k) = 'number' then m := m || jsonb_build_object(k, p_manual->k); end if;
  end loop;
  update entregas set manual = manual || m where id = p_entrega;
  perform _corregir(p_entrega);
  select * into n from entregas where id = p_entrega;
  return jsonb_build_object('puntos', n.puntos, 'total', n.total, 'nota', n.nota, 'corregida', n.corregida, 'manual', n.manual);
end $$;

-- ---------- Alumno ----------
create or replace function public.alumno_evaluaciones(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a uuid := _alumno(p_token); c uuid; e uuid;
begin
  select curso_id into c from alumnos where id = a;
  for e in select id from evaluaciones where curso_id = c and publicada loop perform _cerrar_vencidas(e); end loop;
  return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'titulo', v.titulo, 'materia', v.materia, 'abre', v.abre, 'cierra', v.cierra,
      'minutos', v.minutos, 'n', jsonb_array_length(v.preguntas),
      'estado', case when n.fin is not null and n.corregida then 'corregida' when n.fin is not null then 'entregada'
                     when n.id is not null then 'en_curso' when now() < v.abre then 'proxima' when now() > v.cierra then 'cerrada' else 'abierta' end,
      'nota', case when n.corregida then n.nota end) order by v.abre)
    from evaluaciones v left join entregas n on n.evaluacion_id = v.id and n.alumno_id = a
    where v.curso_id = c and v.publicada), '[]'::jsonb);
end $$;

-- Empieza (o retoma) el único intento. Devuelve las preguntas sin respuestas, en el orden de este alumno.
create or replace function public.evaluacion_iniciar(p_token text, p_eval uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a uuid := _alumno(p_token); e evaluaciones; n entregas; o jsonb;
begin
  select * into e from evaluaciones where id = p_eval and publicada and curso_id = (select curso_id from alumnos where id = a);
  if e.id is null then return jsonb_build_object('error', 'no_existe'); end if;
  select * into n from entregas where evaluacion_id = p_eval and alumno_id = a;
  if n.id is null then
    if now() < e.abre then return jsonb_build_object('error', 'no_abrio', 'abre', e.abre); end if;
    if now() >= e.cierra then return jsonb_build_object('error', 'cerrada'); end if;
    select jsonb_agg(jsonb_build_object('id', q->>'id', 'p', case when q->>'tipo' = 'mc' then
        (select jsonb_agg(i order by case when e.mezclar then random() else i end) from generate_series(0, jsonb_array_length(q->'o') - 1) i) end)
      order by case when e.mezclar then random() else ord end)
      into o from jsonb_array_elements(e.preguntas) with ordinality t(q, ord);
    insert into entregas(evaluacion_id, alumno_id, orden) values (p_eval, a, o) returning * into n;
  end if;
  if n.fin is null and _vence(e, n) < now() then
    update entregas set fin = _vence(e, n) where id = n.id; perform _corregir(n.id); n.fin := now();
  end if;
  if n.fin is not null then return jsonb_build_object('error', 'ya_entregada'); end if;
  return jsonb_build_object('id', e.id, 'titulo', e.titulo, 'resta', greatest(0, extract(epoch from _vence(e, n) - now()))::int,
    'con_limite', e.minutos is not null,
    'preguntas', (select jsonb_agg(jsonb_build_object('id', x->>'id', 'tipo', q->>'tipo', 'q', q->>'q', 'text', q->>'text',
        'o', case when q->>'tipo' = 'mc' then (select jsonb_agg(q->'o'->(pi::int) order by pord) from jsonb_array_elements_text(x->'p') with ordinality pp(pi, pord)) end,
        'r', case when q->>'tipo' = 'mc' and n.respuestas ? (x->>'id') then
               (select to_jsonb(pord - 1) from jsonb_array_elements_text(x->'p') with ordinality pp(pi, pord) where pi = n.respuestas->>(x->>'id'))
             else n.respuestas->(x->>'id') end) order by xo)
      from jsonb_array_elements(n.orden) with ordinality xx(x, xo)
      join lateral (select q from jsonb_array_elements(e.preguntas) q where q->>'id' = x->>'id') qq on true));
end $$;

-- Guarda respuestas (p_fin = true entrega). Las opciones llegan en el orden que vio el alumno.
create or replace function public.evaluacion_responder(p_token text, p_eval uuid, p_respuestas jsonb, p_fin boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a uuid := _alumno(p_token); e evaluaciones; n entregas; x jsonb; v jsonb; r jsonb := '{}'::jsonb; tipo text;
begin
  select * into n from entregas where evaluacion_id = p_eval and alumno_id = a;
  if n.id is null then return jsonb_build_object('error', 'no_iniciada'); end if;
  if n.fin is not null then return jsonb_build_object('error', 'ya_entregada'); end if;
  select * into e from evaluaciones where id = p_eval;
  if jsonb_typeof(p_respuestas) <> 'object' or octet_length(p_respuestas::text) > 60000 then return jsonb_build_object('error', 'invalido'); end if;
  -- 20 segundos de tolerancia por la conexión
  if now() > _vence(e, n) + interval '20 seconds' then
    update entregas set fin = _vence(e, n) where id = n.id; perform _corregir(n.id);
    return jsonb_build_object('error', 'tiempo');
  end if;
  for x in select * from jsonb_array_elements(n.orden) loop
    v := p_respuestas->(x->>'id');
    continue when v is null or v = 'null'::jsonb;
    select q->>'tipo' into tipo from jsonb_array_elements(e.preguntas) q where q->>'id' = x->>'id';
    if tipo = 'mc' and jsonb_typeof(v) = 'number' and (v::text)::int between 0 and jsonb_array_length(x->'p') - 1 then
      r := r || jsonb_build_object(x->>'id', x->'p'->>((v::text)::int));
    elsif tipo = 'dev' and jsonb_typeof(v) = 'string' then
      r := r || jsonb_build_object(x->>'id', left(v #>> '{}', 2000));
    end if;
  end loop;
  update entregas set respuestas = respuestas || r, fin = case when p_fin then least(now(), _vence(e, n)) else null end where id = n.id;
  if p_fin then perform _corregir(n.id); end if;
  return jsonb_build_object('ok', true, 'resta', greatest(0, extract(epoch from _vence(e, n) - now()))::int);
end $$;

-- ---------- Permisos de las evaluaciones ----------
revoke execute on function public._vence(public.evaluaciones, public.entregas), public._corregir(uuid), public._cerrar_vencidas(uuid),
  public._eval_json(public.evaluaciones, boolean) from public, anon, authenticated;
revoke execute on function
  public.evaluacion_guardar(text, uuid, uuid, text, text, jsonb, timestamptz, timestamptz, int, boolean, boolean),
  public.evaluacion_borrar(text, uuid), public.docente_evaluaciones(text, uuid), public.evaluacion_resultados(text, uuid),
  public.evaluacion_corregir(text, uuid, jsonb), public.alumno_evaluaciones(text), public.evaluacion_iniciar(text, uuid),
  public.evaluacion_responder(text, uuid, jsonb, boolean) from public;
grant execute on function
  public.evaluacion_guardar(text, uuid, uuid, text, text, jsonb, timestamptz, timestamptz, int, boolean, boolean),
  public.evaluacion_borrar(text, uuid), public.docente_evaluaciones(text, uuid), public.evaluacion_resultados(text, uuid),
  public.evaluacion_corregir(text, uuid, jsonb), public.alumno_evaluaciones(text), public.evaluacion_iniciar(text, uuid),
  public.evaluacion_responder(text, uuid, jsonb, boolean) to anon, authenticated;

notify pgrst, 'reload schema';
