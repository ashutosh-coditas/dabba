# Use OrbStack's docker when present (make 3.81 ignores an exported PATH for lookups).
DOCKER := $(if $(wildcard $(HOME)/.orbstack/bin/docker),$(HOME)/.orbstack/bin/docker,docker)

.PHONY: help db-init doctor docker-up docker-down docker-reset docker-logs docker-ps

help:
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
