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
# 🔧 Troubleshooting & Maintenance (Hetzner)
# ----------------------------------------

diagnose-hetzner: ## Run comprehensive diagnostic on Hetzner server
	@echo "🔍 Running comprehensive diagnostic on Hetzner server..."
	./scripts/diagnose-hetzner.sh

fix-db-hetzner: ## Fix database connection issues on Hetzner
	@echo "🔧 Fixing database connection on Hetzner server..."
	./scripts/fix-db-connection-hetzner.sh

cleanup-hetzner: ## Clean up Docker cache and images on Hetzner
	@echo "🧹 Cleaning up Hetzner server..."
	./scripts/cleanup-hetzner.sh

# ----------------------------------------
# 🚀 Deployment (Hetzner)
# ----------------------------------------

deploy: deploy-hetzner ## Main deployment command

deploy-hetzner: ## Deploy to Hetzner server
	@echo "🚀 Deploying to Hetzner server..."
	./scripts/deploy-simple.sh

deploy-logs: ## Monitor deployment logs
	@echo "📋 Monitoring deployment logs..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml logs -f"

deploy-status: ## Check deployment status
	@echo "📊 Checking deployment status..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml ps"

deploy-restart: ## Restart all services
	@echo "🔄 Restarting all services..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml restart"

deploy-rebuild: ## Rebuild and redeploy everything (uses cleanup script)
	@echo "🔨 Rebuilding and redeploying with cleanup..."
	./scripts/cleanup-hetzner.sh

deploy-ssl: ## Run SSL setup script on Hetzner server
	@echo "🔒 Running SSL setup on Hetzner server..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app/scripts && chmod +x setup-ssl.sh && ./setup-ssl.sh"

# ----------------------------------------
# 🔧 Maintenance
# ----------------------------------------

deploy-backup: ## Create manual backup
	@echo "💾 Creating manual backup..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml exec -T postgres pg_dump -U cosmo_prod_user cosmo_production > backup_$(shell date +%Y%m%d_%H%M%S).sql"

deploy-clean: ## Clean up server space
	@echo "🧹 Cleaning up server space..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"docker system prune -f && docker volume prune -f"

deploy-clean-full: ## Limpieza profunda (sin volúmenes)
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 "bash /app/scripts/full-cleanup.sh"

deploy-clean-full-volumes: ## Limpieza profunda (con volúmenes)
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 "bash /app/scripts/full-cleanup.sh --with-volumes"

deploy-health: ## Check system health
	@echo "🏥 Checking system health..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"df -h /mnt/hetzner-volume && docker compose -f /app/docker-compose.hetzner.yml ps"

# ----------------------------------------
# 🔄 CI/CD Configuration
# ----------------------------------------

ci-test-ssh: ## Test SSH connection to Hetzner server
	@echo "🔌 Testing SSH connection to Hetzner server..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 "echo '✅ SSH connection working!'"

ci-test-env: ## Test environment file validity
	@echo "🧪 Testing environment file validity..."
	@bash -c 'source .env.hetzner.production && echo "✅ Environment file is valid!"'

ci-check-setup: ## Check if CI/CD prerequisites are ready
	@echo "🔍 Checking CI/CD prerequisites..."
	@echo ""
	@if [ -f ~/.ssh/id_rsa_hetzner ]; then \
		echo "✅ SSH key found: ~/.ssh/id_rsa_hetzner"; \
	else \
		echo "❌ SSH key not found: ~/.ssh/id_rsa_hetzner"; \
	fi
	@if [ -f .env.hetzner.production ]; then \
		echo "✅ Environment file found: .env.hetzner.production"; \
	else \
		echo "❌ Environment file not found: .env.hetzner.production"; \
	fi
	@if [ -f .github/workflows/hetzner-deploy.yml ]; then \
		echo "✅ GitHub workflow found: .github/workflows/hetzner-deploy.yml"; \
	else \
		echo "❌ GitHub workflow not found: .github/workflows/hetzner-deploy.yml"; \
	fi
	@echo ""
	@echo "📖 Next steps:"
	@echo "   1. Copy SSH key to GitHub secrets"
	@echo "   2. Copy env file to GitHub secrets"
	@echo "   3. Push to main branch to trigger deployment"

# ----------------------------------------
# 🔗 Quick Access
# ----------------------------------------

ssh-hetzner: ## SSH to Hetzner server
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222

deploy-web-restart: ## Restart only frontend
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml restart web"

deploy-api-restart: ## Restart only API
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml restart api"

# ----------------------------------------
# 🐳 Docker
# ----------------------------------------

docker_up: ## Start Docker containers
	docker compose up -d

docker_build: ## Build Docker containers
	docker compose build

docker_reset: ## Reset Docker with volume removal and rebuild
	docker compose down -v && docker compose up -d --build

# ----------------------------------------
# 🗄️ Database Operations
# ----------------------------------------

db-migrate: ## Run database migrations
	@echo "🔄 Running database migrations..."
	cd packages/database && yarn db:migrate

db-generate: ## Generate new migration from entity changes
	@echo "📝 Generating new migration..."
	cd packages/database && yarn db:generate

db-revert: ## Revert last migration
	@echo "⏪ Reverting last migration..."
	cd packages/database && yarn db:revert

db-create-migration: ## Create new empty migration file
	@echo "📄 Creating new migration file..."
	@read -p "Enter migration name: " name; \
	cd packages/database && yarn migration:create src/migrations/$$name

# ----------------------------------------
# 📋 API Documentation & Testing
# ----------------------------------------

api-docs: ## Open Swagger documentation in browser
	@./docs/scripts/generate-postman.sh docs

api-schema: ## Generate OpenAPI/Swagger schema JSON
	@./docs/scripts/generate-postman.sh schema

postman-collection: ## Generate Postman collection from OpenAPI schema
	@./docs/scripts/generate-postman.sh collection

postman-env: ## Generate Postman environment files
	@./docs/scripts/generate-postman.sh env

postman-all: ## Generate complete Postman setup
	@./docs/scripts/generate-postman.sh all

postman-optimize: ## Optimize existing Postman collection structure
	@./docs/scripts/optimize-postman.sh optimize

api-test-health: ## Test API health endpoint
	@./docs/scripts/generate-postman.sh test

# ----------------------------------------
# 🔐 Security & Secrets Generation
# ----------------------------------------

generate-secrets: ## Generate new production secrets
	@echo "🔐 Generating new production secrets..."
	@./scripts/generate-production-secrets.sh

# ----------------------------------------
# 🆘 Quick Troubleshooting Commands
# ----------------------------------------

quick-fix: ## Quick fix for common issues (runs diagnostic + DB fix)
	@echo "🚑 Running quick fix sequence..."
	@echo "Step 1: Diagnosing..."
	@./scripts/diagnose-hetzner.sh || true
	@echo "Step 2: Fixing DB connection..."
	@./scripts/fix-db-connection-hetzner.sh
	@echo "✅ Quick fix completed!"

emergency-restart: ## Emergency restart of all services
	@echo "🚨 Emergency restart - stopping and starting all services..."
	@ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker-compose -f docker-compose.hetzner.yml down && sleep 5 && docker-compose -f docker-compose.hetzner.yml up -d"

check-connection: ## Quick connection test
	@echo "🔍 Testing application connectivity..."
	@curl -f https://simplycosmo.com/health || echo "❌ Health check failed"
	@curl -f https://simplycosmo.com/api/health || echo "❌ API health check failed"

troubleshoot-help: ## Show troubleshooting workflow
	@echo "🆘 TROUBLESHOOTING WORKFLOW:"
	@echo "1. make diagnose-hetzner    # Comprehensive diagnostic"
	@echo "2. make fix-db-hetzner      # Fix DB connection issues"
	@echo "3. make cleanup-hetzner     # Clean Docker cache if needed"
	@echo "4. make quick-fix           # Run steps 1+2 automatically"
	@echo "5. make emergency-restart   # Nuclear option - restart everything"
	@echo ""
	@echo "🔍 MONITORING COMMANDS:"
	@echo "• make deploy-logs          # Watch real-time logs"
	@echo "• make deploy-status        # Check container status"
	@echo "• make check-connection     # Test if app is responding"
