-- =====================================================================
-- Pizarra Lumi · esquema de base de datos para Supabase
-- Pegar completo en Supabase > SQL Editor > New query > Run.
-- Se puede volver a ejecutar: no borra datos.
--
-- Cómo funciona la seguridad:
--  * Las tablas tienen RLS activado y NINGUNA política: nadie puede leerlas
--    ni escribirlas directamente con la clave pública (anon).
--  * Todo pasa por funciones (RPC) que verifican una sesión: la docente solo
--    toca sus cursos y cada alumno solo su propio avance.
--  * Las claves de 4 números se guardan cifradas (bcrypt). Después de 5
--    intentos fallidos, la cuenta se bloquea 5 minutos.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tablas ----------
create table if not exists public.docentes (
  id              uuid primary key default gen_random_uuid(),
  usuario         text not null unique check (usuario ~ '^[a-z0-9._-]{3,20}$'),
  pin_hash        text not null,
  fallos          int  not null default 0,
  bloqueado_hasta timestamptz,
  creado          timestamptz not null default now()
);

create table if not exists public.cursos (
  id         uuid primary key default gen_random_uuid(),
  docente_id uuid not null references public.docentes(id) on delete cascade,
  division   text not null check (division ~ '^[A-H]$'),
  turno      text not null check (turno in ('Mañana','Tarde','Vespertino','Jornada completa')),
  escuela    text not null default '' check (char_length(escuela) <= 60),
  codigo     text not null unique check (codigo ~ '^[A-Z2-9]{6}$'),
  creado     timestamptz not null default now()
);

create table if not exists public.alumnos (
  id              uuid primary key default gen_random_uuid(),
  curso_id        uuid not null references public.cursos(id) on delete cascade,
  nombre          text not null check (char_length(nombre) between 1 and 40),
  pin_hash        text,
  fallos          int  not null default 0,
  bloqueado_hasta timestamptz,
  estado          jsonb not null default '{}'::jsonb,
  creado          timestamptz not null default now()
);
create unique index if not exists alumnos_nombre_por_curso on public.alumnos (curso_id, lower(nombre));

create table if not exists public.tareas (
  id       uuid primary key default gen_random_uuid(),
  curso_id uuid not null references public.cursos(id) on delete cascade,
  titulo   text not null check (char_length(titulo) between 1 and 80),
  datos    jsonb not null default '{}'::jsonb,
  creada   timestamptz not null default now()
);

create table if not exists public.alertas (
  id        uuid primary key default gen_random_uuid(),
  alumno_id uuid not null references public.alumnos(id) on delete cascade,
  texto     text not null check (char_length(texto) <= 200),
  creada    timestamptz not null default now()
);

create table if not exists public.sesiones (
  token      text primary key,
  docente_id uuid references public.docentes(id) on delete cascade,
  alumno_id  uuid references public.alumnos(id) on delete cascade,
  vence      timestamptz not null,
  check (num_nonnulls(docente_id, alumno_id) = 1)
);

alter table public.docentes enable row level security;
alter table public.cursos   enable row level security;
alter table public.alumnos  enable row level security;
alter table public.tareas   enable row level security;
alter table public.alertas  enable row level security;
alter table public.sesiones enable row level security;
revoke all on public.docentes, public.cursos, public.alumnos, public.tareas, public.alertas, public.sesiones from anon, authenticated;

-- ---------- Funciones internas (no se exponen) ----------
create or replace function public._token() returns text
language sql volatile set search_path = public, extensions as
$$ select encode(gen_random_bytes(24), 'hex') $$;

create or replace function public._pin_ok(p text) returns boolean
language sql immutable as
$$ select p ~ '^[0-9]{4}$' and p !~ '^(.)\1{3}$' and p not in ('1234','4321') $$;

create or replace function public._codigo() returns text
language plpgsql volatile set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text;
begin
  loop
    select string_agg(substr(a, 1 + (get_byte(b, i) % 32), 1), '')
      into c from (select gen_random_bytes(6) b) x, generate_series(0,5) i;
    exit when not exists (select 1 from cursos where codigo = c);
  end loop;
  return c;
end $$;

create or replace function public._docente(p_token text) returns uuid
language plpgsql stable set search_path = public as $$
declare d uuid;
begin
  select docente_id into d from sesiones where token = p_token and vence > now() and docente_id is not null;
  if d is null then raise exception 'sesion_invalida'; end if;
  return d;
end $$;

create or replace function public._alumno(p_token text) returns uuid
language plpgsql stable set search_path = public as $$
declare a uuid;
begin
  select alumno_id into a from sesiones where token = p_token and vence > now() and alumno_id is not null;
  if a is null then raise exception 'sesion_invalida'; end if;
  return a;
end $$;

create or replace function public._mi_curso(p_token text, p_curso uuid) returns uuid
language plpgsql stable set search_path = public as $$
declare d uuid := _docente(p_token);
begin
  if not exists (select 1 from cursos where id = p_curso and docente_id = d) then raise exception 'sin_permiso'; end if;
  return d;
end $$;

create or replace function public._curso_json(c public.cursos) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object('id', c.id, 'div', c.division, 'turno', c.turno, 'escuela', c.escuela, 'codigo', c.codigo,
    'alumnos', (select count(*) from alumnos where curso_id = c.id))
$$;

create or replace function public._tarea_json(t public.tareas) returns jsonb
language sql stable as $$
  select t.datos || jsonb_build_object('id', t.id, 'titulo', t.titulo, 'curso', t.curso_id,
    'creada', (extract(epoch from t.creada) * 1000)::bigint)
$$;

-- ---------- Docentes ----------
create or replace function public.docente_registrar(p_usuario text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare d uuid; t text := _token(); u text := lower(trim(p_usuario));
begin
  if u !~ '^[a-z0-9._-]{3,20}$' then return jsonb_build_object('error', 'usuario_invalido'); end if;
  if not _pin_ok(p_pin) then return jsonb_build_object('error', 'clave_debil'); end if;
  if exists (select 1 from docentes where usuario = u) then return jsonb_build_object('error', 'usuario_existe'); end if;
  insert into docentes(usuario, pin_hash) values (u, crypt(p_pin, gen_salt('bf'))) returning id into d;
  insert into sesiones(token, docente_id, vence) values (t, d, now() + interval '12 hours');
  return jsonb_build_object('token', t, 'usuario', u);
end $$;

create or replace function public.docente_entrar(p_usuario text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r docentes; t text;
begin
  select * into r from docentes where usuario = lower(trim(p_usuario));
  if r.id is null then return jsonb_build_object('error', 'credenciales'); end if;
  if r.bloqueado_hasta > now() then return jsonb_build_object('error', 'bloqueado'); end if;
  if r.pin_hash <> crypt(p_pin, r.pin_hash) then
    update docentes set fallos = case when fallos >= 4 then 0 else fallos + 1 end,
      bloqueado_hasta = case when fallos >= 4 then now() + interval '5 minutes' else bloqueado_hasta end
      where id = r.id;
    return jsonb_build_object('error', 'credenciales');
  end if;
  update docentes set fallos = 0, bloqueado_hasta = null where id = r.id;
  delete from sesiones where vence < now();
  t := _token();
  insert into sesiones(token, docente_id, vence) values (t, r.id, now() + interval '12 hours');
  return jsonb_build_object('token', t, 'usuario', r.usuario);
end $$;

create or replace function public.salir(p_token text) returns void
language sql security definer set search_path = public as
$$ delete from sesiones where token = p_token $$;

create or replace function public.docente_cursos(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare d uuid := _docente(p_token);
begin
  return jsonb_build_object('usuario', (select usuario from docentes where id = d),
    'cursos', coalesce((select jsonb_agg(_curso_json(c) order by c.division, c.turno) from cursos c where c.docente_id = d), '[]'::jsonb));
end $$;

create or replace function public.curso_guardar(p_token text, p_id uuid, p_division text, p_turno text, p_escuela text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare d uuid := _docente(p_token); c cursos; e text := coalesce(trim(p_escuela), '');
begin
  if exists (select 1 from cursos where docente_id = d and division = p_division and turno = p_turno and escuela = e and id is distinct from p_id) then
    return jsonb_build_object('error', 'curso_repetido');
  end if;
  if p_id is null then
    insert into cursos(docente_id, division, turno, escuela, codigo) values (d, p_division, p_turno, e, _codigo()) returning * into c;
  else
    update cursos set division = p_division, turno = p_turno, escuela = e where id = p_id and docente_id = d returning * into c;
    if c.id is null then raise exception 'sin_permiso'; end if;
  end if;
  return _curso_json(c);
end $$;

create or replace function public.curso_cambiar_codigo(p_token text, p_curso uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare n text := _codigo();
begin
  perform _mi_curso(p_token, p_curso);
  update cursos set codigo = n where id = p_curso;
  return n;
end $$;

create or replace function public.curso_panel(p_token text, p_curso uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _mi_curso(p_token, p_curso);
  return jsonb_build_object(
    'curso', (select _curso_json(c) from cursos c where c.id = p_curso),
    'alumnos', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'nombre', a.nombre, 'tiene_clave', a.pin_hash is not null, 'estado', a.estado) order by lower(a.nombre)) from alumnos a where a.curso_id = p_curso), '[]'::jsonb),
    'tareas', coalesce((select jsonb_agg(_tarea_json(t) order by t.creada desc) from tareas t where t.curso_id = p_curso), '[]'::jsonb),
    'alertas', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'aid', l.alumno_id, 'texto', l.texto, 't', (extract(epoch from l.creada) * 1000)::bigint) order by l.creada) from alertas l join alumnos a on a.id = l.alumno_id where a.curso_id = p_curso), '[]'::jsonb));
end $$;

create or replace function public.alumnos_agregar(p_token text, p_curso uuid, p_nombres text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n text; ok text[] := '{}'; rep text[] := '{}';
begin
  perform _mi_curso(p_token, p_curso);
  if coalesce(array_length(p_nombres, 1), 0) > 60 then return jsonb_build_object('error', 'demasiados'); end if;
  foreach n in array p_nombres loop
    n := left(regexp_replace(trim(n), '\s+', ' ', 'g'), 40);
    continue when n = '';
    if exists (select 1 from alumnos where curso_id = p_curso and lower(nombre) = lower(n)) then rep := rep || n;
    else insert into alumnos(curso_id, nombre) values (p_curso, n); ok := ok || n; end if;
  end loop;
  return jsonb_build_object('agregados', to_jsonb(ok), 'repetidos', to_jsonb(rep));
end $$;

create or replace function public.alumno_eliminar(p_token text, p_alumno uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _mi_curso(p_token, (select curso_id from alumnos where id = p_alumno));
  delete from alumnos where id = p_alumno;
end $$;

create or replace function public.alumno_resetear_clave(p_token text, p_alumno uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _mi_curso(p_token, (select curso_id from alumnos where id = p_alumno));
  update alumnos set pin_hash = null, fallos = 0, bloqueado_hasta = null where id = p_alumno;
  delete from sesiones where alumno_id = p_alumno;
end $$;

create or replace function public.texto_revisar(p_token text, p_alumno uuid, p_t bigint, p_ok boolean, p_comentario text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _mi_curso(p_token, (select curso_id from alumnos where id = p_alumno));
  update alumnos set estado = jsonb_set(estado, '{textos}', (
    select coalesce(jsonb_agg(case when (e->>'t')::bigint = p_t
      then e || jsonb_build_object('rev', jsonb_build_object('ok', p_ok, 'c', left(coalesce(p_comentario, ''), 140), 't', (extract(epoch from now()) * 1000)::bigint))
      else e end), '[]'::jsonb)
    from jsonb_array_elements(coalesce(estado->'textos', '[]'::jsonb)) e))
  where id = p_alumno;
end $$;

create or replace function public.tarea_crear(p_token text, p_curso uuid, p_titulo text, p_datos jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t tareas;
begin
  perform _mi_curso(p_token, p_curso);
  if octet_length(p_datos::text) > 120000 then return jsonb_build_object('error', 'muy_grande'); end if;
  insert into tareas(curso_id, titulo, datos) values (p_curso, left(trim(p_titulo), 80), p_datos) returning * into t;
  return _tarea_json(t);
end $$;

create or replace function public.tarea_borrar(p_token text, p_tarea uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _mi_curso(p_token, (select curso_id from tareas where id = p_tarea));
  delete from tareas where id = p_tarea;
end $$;

-- ---------- Alumnos ----------
create or replace function public.curso_por_codigo(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cursos;
begin
  select * into c from cursos where codigo = upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
  if c.id is null then return null; end if;
  return jsonb_build_object('curso', _curso_json(c),
    'alumnos', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'nombre', a.nombre, 'tiene_clave', a.pin_hash is not null) order by lower(a.nombre)) from alumnos a where a.curso_id = c.id), '[]'::jsonb));
end $$;

create or replace function public.alumno_entrar(p_alumno uuid, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r alumnos; t text;
begin
  select * into r from alumnos where id = p_alumno;
  if r.id is null then return jsonb_build_object('error', 'no_existe'); end if;
  if r.pin_hash is null then return jsonb_build_object('error', 'sin_clave'); end if;
  if r.bloqueado_hasta > now() then return jsonb_build_object('error', 'bloqueado'); end if;
  if r.pin_hash <> crypt(p_pin, r.pin_hash) then
    update alumnos set fallos = case when fallos >= 4 then 0 else fallos + 1 end,
      bloqueado_hasta = case when fallos >= 4 then now() + interval '5 minutes' else bloqueado_hasta end
      where id = r.id;
    return jsonb_build_object('error', case when r.fallos >= 4 then 'bloqueado' else 'clave' end);
  end if;
  update alumnos set fallos = 0, bloqueado_hasta = null where id = r.id;
  t := _token();
  insert into sesiones(token, alumno_id, vence) values (t, r.id, now() + interval '8 hours');
  return jsonb_build_object('token', t);
end $$;

create or replace function public.alumno_crear_clave(p_alumno uuid, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare t text;
begin
  if not _pin_ok(p_pin) then return jsonb_build_object('error', 'clave_debil'); end if;
  update alumnos set pin_hash = crypt(p_pin, gen_salt('bf')), fallos = 0, bloqueado_hasta = null
    where id = p_alumno and pin_hash is null;
  if not found then return jsonb_build_object('error', 'ya_tiene_clave'); end if;
  t := _token();
  insert into sesiones(token, alumno_id, vence) values (t, p_alumno, now() + interval '8 hours');
  return jsonb_build_object('token', t);
end $$;

create or replace function public.alumno_estado(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a alumnos;
begin
  select * into a from alumnos where id = _alumno(p_token);
  return jsonb_build_object(
    'alumno', jsonb_build_object('id', a.id, 'nombre', a.nombre, 'curso', a.curso_id, 'estado', a.estado),
    'curso', (select _curso_json(c) from cursos c where c.id = a.curso_id),
    'tareas', coalesce((select jsonb_agg(_tarea_json(t) order by t.creada desc) from tareas t where t.curso_id = a.curso_id), '[]'::jsonb));
end $$;

-- Guarda el avance del alumno. Conserva las devoluciones que la docente ya
-- dejó en sus textos aunque el equipo del alumno mande una copia vieja.
create or replace function public.alumno_guardar(p_token text, p_estado jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare a uuid := _alumno(p_token); viejo jsonb;
begin
  if octet_length(p_estado::text) > 300000 then raise exception 'muy_grande'; end if;
  select estado into viejo from alumnos where id = a;
  update alumnos set estado = jsonb_set(p_estado, '{textos}', (
    select coalesce(jsonb_agg(case when e ? 'rev' then e else e || coalesce(
      (select jsonb_build_object('rev', x->'rev') from jsonb_array_elements(coalesce(viejo->'textos', '[]'::jsonb)) x
        where x->>'t' = e->>'t' and x ? 'rev' limit 1), '{}'::jsonb) end), '[]'::jsonb)
    from jsonb_array_elements(coalesce(p_estado->'textos', '[]'::jsonb)) e))
  where id = a;
end $$;

create or replace function public.alerta_crear(p_token text, p_texto text) returns void
language plpgsql security definer set search_path = public as $$
declare a uuid := _alumno(p_token);
begin
  if (select count(*) from alertas where alumno_id = a and creada > now() - interval '1 hour') < 10 then
    insert into alertas(alumno_id, texto) values (a, left(p_texto, 200));
  end if;
end $$;

-- ---------- Permisos ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.docente_registrar(text, text), public.docente_entrar(text, text), public.salir(text),
  public.docente_cursos(text), public.curso_guardar(text, uuid, text, text, text),
  public.curso_cambiar_codigo(text, uuid), public.curso_panel(text, uuid),
  public.alumnos_agregar(text, uuid, text[]), public.alumno_eliminar(text, uuid),
  public.alumno_resetear_clave(text, uuid), public.texto_revisar(text, uuid, bigint, boolean, text),
  public.tarea_crear(text, uuid, text, jsonb), public.tarea_borrar(text, uuid),
  public.curso_por_codigo(text), public.alumno_entrar(uuid, text), public.alumno_crear_clave(uuid, text),
  public.alumno_estado(text), public.alumno_guardar(text, jsonb), public.alerta_crear(text, text)
to anon, authenticated;
