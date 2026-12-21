#!/bin/bash
# Checks the local development environment. Exit code 1 if a required check fails.
cd "$(dirname "$0")/.." || exit 1
export PATH="$HOME/.orbstack/bin:/opt/homebrew/bin:$PATH"

fail=0
ok()   { printf '  \033[32mok\033[0m    %s\n' "$1"; }
bad()  { printf '  \033[31mFAIL\033[0m  %s\n' "$1"; fail=1; }
warn() { printf '  \033[33mwarn\033[0m  %s\n' "$1"; }

want_node=$(grep -E '^node' .mise.toml | sed -E 's/.*"(.*)"/\1/')
want_pnpm=$(grep -E '^pnpm' .mise.toml | sed -E 's/.*"(.*)"/\1/')
PSQL=/opt/homebrew/opt/postgresql@16/bin/psql

echo "Required tools"
for t in git gh mise direnv fd pre-commit gitleaks jq redis-cli; do
  command -v "$t" >/dev/null 2>&1 && ok "$t" || bad "$t not found"
done
[ -x "$PSQL" ] && ok "psql (postgresql@16)" || bad "postgresql@16 not installed"

echo "Versions (from .mise.toml)"
have_node=$(mise exec -- node -v 2>/dev/null | sed 's/^v//')
have_pnpm=$(mise exec -- pnpm -v 2>/dev/null)
[ "$have_node" = "$want_node" ] && ok "node $have_node" || bad "node is '$have_node', expected $want_node (run: mise install)"
[ "$have_pnpm" = "$want_pnpm" ] && ok "pnpm $have_pnpm" || bad "pnpm is '$have_pnpm', expected $want_pnpm (run: mise install)"

echo "Native services"
if PGPASSWORD=dabba "$PSQL" -h 127.0.0.1 -p 5432 -U dabba -d dabba_dev -tAc 'select 1' >/dev/null 2>&1; then
  ok "postgres: dabba_dev reachable as dabba (5432)"
else
  bad "cannot connect to dabba_dev on 5432 (run: brew services start postgresql@16, then make db-init)"
fi
if PGPASSWORD=dabba "$PSQL" -h 127.0.0.1 -p 5432 -U dabba -d dabba_test -tAc 'select 1' >/dev/null 2>&1; then
  ok "postgres: dabba_test reachable"
else
  bad "dabba_test missing (run: make db-init)"
fi
[ "$(redis-cli -h 127.0.0.1 ping 2>/dev/null)" = "PONG" ] && ok "redis (6379)" || bad "redis not responding (run: brew services start redis)"

echo "Git hooks"
[ -x .git/hooks/pre-commit ] && ok "pre-commit hook installed" || bad "pre-commit hook missing (run: pre-commit install)"
[ -x .git/hooks/commit-msg ] && ok "commit-msg hook installed" || bad "commit-msg hook missing (run: pre-commit install --hook-type commit-msg)"

echo "Docker (optional, for parity later)"
if command -v docker >/dev/null 2>&1; then
  if docker info >/dev/null 2>&1; then ok "docker engine running"; else warn "docker installed but engine is stopped (fine for local-only)"; fi
else
  warn "docker not on PATH (fine for local-only)"
fi

echo
[ $fail -eq 0 ] && echo "All required checks passed." || echo "Some required checks failed."
exit $fail
