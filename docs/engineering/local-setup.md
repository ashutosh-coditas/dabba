# Local setup

Everything runs on your Mac. No cloud accounts are needed.
The default is **native** Postgres and Redis. Docker is kept ready but is optional.

## Tools
Installed with Homebrew: `mise`, `fd`, `direnv`, `pre-commit`, `gitleaks`, `redis`, and the OrbStack cask (optional Docker engine).
Postgres 16 (`postgresql@16`) was already installed.
Node and pnpm are pinned in `.mise.toml` and installed by `mise install`.

`~/.zshrc` activates `mise` and `direnv` and adds OrbStack's tools to the PATH.
`nvm` is also installed on this machine but is unused here.

## First-time setup
One command does the steps below (it is safe to re-run):
```bash
make setup
```
Or step by step:
```bash
mise install                 # Node and pnpm at the pinned versions
cp .env.example .env         # local settings
brew services start postgresql@16
brew services start redis
make db-init                 # creates role dabba, databases dabba_dev and dabba_test
pnpm install
pnpm db:generate             # Prisma client
pnpm db:migrate              # schema in dabba_dev (tests migrate dabba_test themselves)
pre-commit install --install-hooks
pre-commit install --hook-type commit-msg
make doctor                  # all required checks should pass
```
Optional: `cp .envrc.example .envrc && direnv allow` to auto-load `.env`.

## Native services (default)
| Service | Address | Notes |
|---|---|---|
| Postgres 16 | `127.0.0.1:5432` | role `dabba` / password `dabba`; databases `dabba_dev`, `dabba_test`; role time zone is UTC |
| Redis | `127.0.0.1:6379` | no password, bound to localhost only |

**Shared Postgres server.** Another local project (`gatepass`) uses the same Postgres server.
Dabba only uses the `dabba` role and the `dabba_*` databases. Never touch the `gatepass_*` databases or the `gatepass` role.
`scripts/db-init.sh` only creates and alters Dabba objects, and is safe to re-run.

## Docker (optional)
`compose.yaml` runs Postgres 16 and Redis 7 in containers (Postgres on host port **5433**, so it never clashes with the native one).
Use it for CI parity, a clean reset, or onboarding another developer.
```bash
open -a OrbStack         # start the Docker engine
make docker-up           # start containers
make docker-down         # stop (data kept)
make docker-reset        # stop and delete container data
```
To point the app at the containers, set `DATABASE_URL` to the port 5433 value in `.env`.
OrbStack does not start at login.

## Daily use
```bash
make dev        # API (4000) and the four apps (3000 customer, 3001 cook, 3002 rider, 3003 ops)
make check      # what CI runs: format, lint, typecheck, test, build
```
- The demo clock (time simulator) is off by default. Set `DEMO_CLOCK_ENABLED=true` in `.env` to use `/v1/platform/clock/*`.
- Sign-in codes are not sent anywhere. With `DEV_INBOX_ENABLED=true` (the `.env.example` default) read the code at `GET /v1/dev/otp-inbox?phone=9876543210`, or set `FAKE_OTP_CODE=123456` for a fixed code in demos.
- Staff (ops, finance) are created from the command line, never over HTTP: `STAFF_PASSWORD='at least 10 chars' pnpm --filter @dabba/api staff:create ops@example.test ops`.
- Web apps read `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).
- pnpm blocks dependency install scripts by default. Allowed ones are listed under `allowBuilds` in `pnpm-workspace.yaml` (Prisma, SWC).
- `pnpm setup` is a built-in pnpm command; use `make setup` or `pnpm run setup`.

## Commands
`make help` lists them: `setup`, `dev`, `check`, `test`, `db-init`, `doctor`, `docker-up`, `docker-down`, `docker-reset`, `docker-logs`, `docker-ps`.

## Troubleshooting
- Tests fail to connect: start Postgres and Redis, then run `make db-init`.
- Postgres or Redis not responding: `brew services list`, then `brew services start postgresql@16` or `redis`.
- Wrong Node version: `mise install`, then open a new terminal.
- `docker: command not found`: only needed for Docker mode. Open OrbStack, then open a new terminal.
- Paths: the workspace folder is `FDE role` (with a space). Quote paths in shell commands.
