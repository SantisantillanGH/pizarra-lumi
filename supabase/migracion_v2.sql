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
