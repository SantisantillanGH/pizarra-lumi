#!/usr/bin/env bash
# Levanta una base local parecida a Supabase (PostgreSQL + PostgREST) para probar.
# Uso: pruebas/base_local.sh [carpeta_datos] [binario_postgrest]
#  - Crea los roles anon / authenticated / authenticator y el esquema "extensions".
#  - PostgREST queda en http://localhost:3000 (las RPC en /rpc/...).
set -euo pipefail
D=${1:-/tmp/lumi-pg}; PGRST=${2:-postgrest}; BIN=/usr/lib/postgresql/16/bin
PORT=54329
if [ ! -d "$D" ]; then
  mkdir -p "$D"; chown postgres "$D" 2>/dev/null || true
  su postgres -c "$BIN/initdb -D $D -A trust -U postgres" >/dev/null
fi
su postgres -c "$BIN/pg_ctl -D $D -o '-p $PORT -k /tmp' -l $D/log status" >/dev/null 2>&1 || \
  su postgres -c "$BIN/pg_ctl -D $D -o '-p $PORT -k /tmp' -l $D/log start -w" >/dev/null
psql -h /tmp -p $PORT -U postgres -v ON_ERROR_STOP=1 -q <<'SQL'
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticator') then create role authenticator login noinherit; end if;
end $$;
grant anon, authenticated to authenticator;
create schema if not exists extensions;
grant usage on schema public, extensions to anon, authenticated;
-- Como en Supabase: las funciones nuevas se pueden ejecutar por defecto (el esquema las revoca)
SQL
cat > "$D/pgrst.conf" <<CONF
db-uri = "postgres://authenticator@localhost:$PORT/postgres"
db-schemas = "public"
db-anon-role = "anon"
server-port = 3000
CONF
echo "PostgreSQL en puerto $PORT. Para PostgREST: $PGRST $D/pgrst.conf"
