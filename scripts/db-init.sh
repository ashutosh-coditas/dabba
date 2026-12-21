#!/bin/bash
# Creates the Dabba role and databases in the local native Postgres. Safe to re-run.
# It only ever touches the 'dabba' role and 'dabba_*' databases.
set -euo pipefail

PSQL="${PSQL:-/opt/homebrew/opt/postgresql@16/bin/psql}"
HOST="${PGHOST:-127.0.0.1}"
PORT="${PGPORT:-5432}"
ADMIN_DB="postgres"

run() { "$PSQL" -h "$HOST" -p "$PORT" -d "$ADMIN_DB" -v ON_ERROR_STOP=1 -qtA "$@"; }

if [ "$(run -c "select 1 from pg_roles where rolname = 'dabba'")" != "1" ]; then
  run -c "create role dabba login password 'dabba' createdb"
  echo "created role dabba"
else
  echo "role dabba exists"
fi

# Store UTC regardless of the server default (business rules use Asia/Kolkata in code).
run -c "alter role dabba set timezone = 'UTC'"

for db in dabba_dev dabba_test; do
  if [ "$(run -c "select 1 from pg_database where datname = '$db'")" != "1" ]; then
    run -c "create database $db owner dabba encoding 'UTF8'"
    echo "created database $db"
  else
    echo "database $db exists"
  fi
done

echo "ok: postgresql://dabba:dabba@$HOST:$PORT/dabba_dev"
