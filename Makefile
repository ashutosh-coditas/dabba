# Use OrbStack's docker when present (make 3.81 ignores an exported PATH for lookups).
DOCKER := $(if $(wildcard $(HOME)/.orbstack/bin/docker),$(HOME)/.orbstack/bin/docker,docker)

.PHONY: help setup dev check test db-init doctor docker-up docker-down docker-reset docker-logs docker-ps

PNPM := mise exec -- pnpm

help:
	@echo "Everyday"
	@echo "  make setup         first-time setup of a fresh checkout (safe to re-run)"
	@echo "  make dev           run the API and the four web apps"
	@echo "  make check         format check, lint, typecheck, test and build"
	@echo "  make test          run the tests"
	@echo ""
	@echo "Local (native, default)"
	@echo "  make db-init       create the dabba role and databases (safe to re-run)"
	@echo "  make doctor        check the local environment"
	@echo ""
	@echo "Docker (optional, Postgres on 5433)"
	@echo "  make docker-up     start Postgres and Redis containers"
	@echo "  make docker-down   stop them (data is kept)"
	@echo "  make docker-reset  stop and DELETE container data volumes"
	@echo "  make docker-logs   follow container logs"
	@echo "  make docker-ps     show container status"

setup:
	@./scripts/setup.sh

dev:
	$(PNPM) dev

test:
	$(PNPM) test

check:
	$(PNPM) format:check
	$(PNPM) lint
	$(PNPM) typecheck
	$(PNPM) test
	$(PNPM) build

db-init:
	@./scripts/db-init.sh

doctor:
	@./scripts/doctor.sh

docker-up:
	$(DOCKER) compose up -d --wait

docker-down:
	$(DOCKER) compose down

docker-reset:
	$(DOCKER) compose down -v

docker-logs:
	$(DOCKER) compose logs -f

docker-ps:
	$(DOCKER) compose ps
