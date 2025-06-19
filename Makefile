# ----------------------------------------
# 💸 Cosmo Makefile
# ----------------------------------------

.DEFAULT_GOAL := help
PROJECT_NAME := Cosmo

# ----------------------------------------
# 🆘 Help
# ----------------------------------------

help: ## Show available commands
	@echo "📘 Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-25s\033[0m %s\n", $$1, $$2}' | sort

# ----------------------------------------
# 📁 Project Info
# ----------------------------------------

tree: ## Show the project structure (excluding node_modules, etc.)
	tree -I "dist|node_modules|.turbo|.next|.git|coverage|build|vendor|.vscode|.idea"

# ----------------------------------------
# 🛠️ Environment Configuration
# ----------------------------------------

configure_env: ## Create missing .env files
	@if [ ! -f .env ]; then \
		echo "Creating .env from sample..."; \
		cp .env.sample .env; \
	fi
	
# ----------------------------------------
# 🐳 Docker
# ----------------------------------------

docker_up: ## Start Docker containers
	docker compose up -d

docker_build: ## Build Docker containers
	docker compose build

docker_reset: ## Reset Docker with volume removal and rebuild
	docker compose down -v && docker compose up -d --build