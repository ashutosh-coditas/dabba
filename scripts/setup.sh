#!/bin/bash
# Prepares a fresh checkout for development. Safe to re-run.
# Needs: Homebrew PostgreSQL 16 and Redis running (see docs/engineering/local-setup.md).
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.orbstack/bin:/opt/homebrew/bin:$PATH"

step() { printf '\n\033[1m%s\033[0m\n' "$1"; }

step "1/6 Tools (node and pnpm from .mise.toml)"
mise install

step "2/6 Environment file"
if [ -f .env ]; then echo ".env exists"; else cp .env.example .env && echo "created .env from .env.example"; fi

step "3/6 Local database role and databases"
./scripts/db-init.sh

step "4/6 Dependencies"
mise exec -- pnpm install

step "5/6 Database client and schema"
mise exec -- pnpm db:generate
mise exec -- pnpm db:migrate

step "6/6 Environment check"
./scripts/doctor.sh

printf '\nDone. Start everything with: make dev   (or: pnpm dev)\n'
