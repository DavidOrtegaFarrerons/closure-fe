# Closure — common commands.
# Everything runs through Docker; the `local-*` targets are the no-Docker fallback.

COMPOSE := docker compose
APP_DIR := app

.DEFAULT_GOAL := help

.PHONY: help dev prod up down logs build rebuild clean sh \
        local-install local-dev local-build local-preview lint typecheck

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

## ---- Docker (primary workflow) ----

dev: ## Run the Vite dev server in Docker with HMR (http://localhost:5173)
	$(COMPOSE) up --build dev

prod: ## Build + serve the production bundle via nginx (http://localhost:8080)
	$(COMPOSE) up --build prod

up: prod ## Alias for `make prod`

down: ## Stop and remove all compose services
	$(COMPOSE) --profile dev --profile prod down

logs: ## Tail logs from running services
	$(COMPOSE) --profile dev --profile prod logs -f

build: ## Build the production image without starting it
	$(COMPOSE) build prod

rebuild: ## Build the production image from scratch (no cache)
	$(COMPOSE) build --no-cache prod

sh: ## Shell into the dev container (must be running)
	$(COMPOSE) exec dev sh

clean: down ## Stop everything and remove built images
	docker image rm -f closure-dev closure-prod 2>/dev/null || true

## ---- Quality (runs in one-off containers) ----

lint: ## Run oxlint
	$(COMPOSE) run --rm --no-deps dev npm run lint

typecheck: ## Run the TypeScript compiler (no emit)
	$(COMPOSE) run --rm --no-deps dev npx tsc -b --force

## ---- Local fallback (no Docker) ----

local-install: ## npm install on the host
	cd $(APP_DIR) && npm install

local-dev: ## Vite dev server on the host (http://localhost:5173)
	cd $(APP_DIR) && npm run dev

local-build: ## Production build on the host (app/dist)
	cd $(APP_DIR) && npm run build

local-preview: local-build ## Build then preview the production bundle on the host
	cd $(APP_DIR) && npm run preview
