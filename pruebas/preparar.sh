#!/usr/bin/env bash
# Rearma la base local desde cero: esquema v1 + datos de ejemplo de la v1 + migración v2 (dos veces)
# y comprueba que los datos de la versión 1 quedaron idénticos.
set -euo pipefail
cd "$(dirname "$0")/.."
PSQL="psql -h /tmp -p 54329 -U postgres -q -v ON_ERROR_STOP=1"
$PSQL -c "drop schema public cascade; create schema public; grant usage on schema public to anon, authenticated;"
git show main:supabase/schema.sql > /tmp/lumi_schema_v1.sql 2>/dev/null || cp supabase/schema.sql /tmp/lumi_schema_v1.sql
$PSQL -f /tmp/lumi_schema_v1.sql
$PSQL -c "notify pgrst, 'reload schema'"; sleep 1
node pruebas/datos_v1.mjs
HUELLA="select md5(string_agg(t::text,'|' order by t::text)) from (
  select row_to_json(x) t from (select id,curso_id,nombre,pin_hash,fallos,estado,creado from alumnos) x
  union all select row_to_json(y) from (select id,docente_id,division,turno,escuela,codigo,creado from cursos) y
  union all select row_to_json(z) from (select id,curso_id,titulo,datos,creada from tareas) z
  union all select row_to_json(w) from (select id,alumno_id,texto,creada from alertas) w
  union all select row_to_json(v) from (select id,usuario,pin_hash from docentes) v) q"
ANTES=$($PSQL -Atc "$HUELLA")
$PSQL -f supabase/migracion_v2.sql 2>/dev/null
$PSQL -f supabase/migracion_v2.sql 2>/dev/null
DESPUES=$($PSQL -Atc "$HUELLA")
$PSQL -c "notify pgrst, 'reload schema'"; sleep 1
echo "Huella de los datos v1 antes:   $ANTES"
echo "Huella de los datos v1 después: $DESPUES"
[ "$ANTES" = "$DESPUES" ] && echo "OK: la migración (ejecutada 2 veces) no cambió ningún dato de la v1" || { echo "ERROR: cambiaron datos"; exit 1; }
$PSQL -Atc "select 'cursos migrados: ' || count(*) || ' (grado ' || string_agg(distinct grado::text, ',') || ', inglés ' || string_agg(distinct ingles::text, ',') || ')' from cursos"
