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
# 🚀 Deployment (Hetzner)
# ----------------------------------------

deploy: deploy-hetzner ## Main deployment command

deploy-hetzner: ## Deploy to Hetzner server (simplified pipeline)
	@echo "🚀 Deploying to Hetzner server..."
	@echo "   • Mantiene volúmenes de datos (postgres, redis)"
	@echo "   • Elimina y reconstruye aplicación sin cache"  
	@echo "   • Ejecuta migraciones automáticamente"
	@echo ""
	./scripts/deploy-hetzner.sh

deploy-logs: ## Monitor deployment logs
	@echo "📋 Monitoring deployment logs..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml logs -f"

deploy-status: ## Check deployment status (uses .env.hetzner.production)
	@echo "📊 Checking deployment status..."
	@if [ -f .env.hetzner.production ]; then \
		source .env.hetzner.production && \
		ssh -i "$${SSH_KEY_PATH:-$$HOME/.ssh/id_ed25519_hetzner}" \
			"$${REMOTE_USER:-root}@$$HETZNER_SERVER_IP" \
			"cd /app && echo '=== Container Status ===' && docker compose -f docker-compose.hetzner.yml ps && echo -e '\n=== Data Volumes ===' && docker volume ls | grep -E '(postgres|redis)' && echo -e '\n=== Recent API Logs ===' && docker compose -f docker-compose.hetzner.yml logs --tail=3 api"; \
	else \
		echo "❌ .env.hetzner.production not found - using legacy command"; \
		ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
			"cd /app && docker compose -f docker-compose.hetzner.yml ps"; \
	fi

deploy-restart: ## Restart all services
	@echo "🔄 Restarting all services..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml restart"

deploy-rebuild: ## Rebuild and redeploy everything (no cache)
	@echo "🔨 Rebuilding and redeploying (no cache)..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml down -v && docker system prune -f && docker compose -f docker-compose.hetzner.yml build --no-cache && docker compose -f docker-compose.hetzner.yml up -d"

deploy-ssl: ## Run SSL setup script on Hetzner server
	@echo "🔒 Running SSL setup on Hetzner server..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app/scripts && chmod +x setup-ssl.sh && ./setup-ssl.sh"

# ----------------------------------------
# � Maintenance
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
# � Taxonomy Management
# ----------------------------------------

taxonomy-generate: ## Generate clean taxonomy JSON files from Excel sources
	@echo "📊 Generating taxonomy JSON files..."
	@cd taxonomies && python3 generate_clean_taxonomies.py

taxonomy-check: ## Check Excel file structure and sheets
	@echo "🔍 Checking Excel file structure..."
	@cd taxonomies && python3 read_excel.py

taxonomy-extract-latam: ## Extract Panama and Costa Rica data
	@echo "🌎 Extracting LATAM taxonomy data..."
	@cd taxonomies && python3 extract_latam.py

taxonomy-install-deps: ## Install Python dependencies for taxonomy scripts
	@echo "📦 Installing Python dependencies..."
	@pip3 install pandas openpyxl numpy

taxonomy-clean: ## Clean generated taxonomy files
	@echo "🧹 Cleaning generated taxonomy files..."
	@rm -f packages/shared/src/data/taxonomy-*.json
	@rm -f taxonomies/generated-json/*.json

# ----------------------------------------
# 🗄️ Taxonomy Database Sync
# ----------------------------------------

taxonomy-sync-latam: ## Sync LATAM taxonomies from JSON to database
	@echo "🔄 Syncing LATAM taxonomies to database..."
	@curl -X POST http://localhost:4000/taxonomy/sync/latam

taxonomy-sync-eu: ## Sync EU taxonomy from external API to database
	@echo "🇪🇺 Syncing EU taxonomy to database..."
	@curl -X POST http://localhost:4000/taxonomy/sync

taxonomy-sync-all: ## Sync all taxonomies (EU + LATAM) to database
	@echo "🌍 Syncing all taxonomies to database..."
	@curl -X POST http://localhost:4000/taxonomy/sync/all

taxonomy-sync-country: ## Sync specific country taxonomy (EU, CO, CR, PA)
	@echo "🇺🇸 Syncing specific country taxonomy..."
	@read -p "Enter country code (EU, CO, CR, PA): " country; \
	curl -X POST http://localhost:4000/taxonomy/sync/$$country

taxonomy-sync-auto: ## Run automatic taxonomy sync script
	@echo "🤖 Running automatic taxonomy sync..."
	@./scripts/init-taxonomies.sh

taxonomy-clean-eu: ## Clean HTML from EU taxonomy data in database
	@echo "🧹 Cleaning HTML from EU taxonomy data..."
	@python3 scripts/clean_eu_taxonomy.py

taxonomy-clean-eu-prod: ## Clean HTML from EU taxonomy data in production database
	@echo "🧹 Cleaning HTML from EU taxonomy data in production..."
	@python3 scripts/clean_eu_taxonomy.py prod

taxonomy-clean-eu-dev: ## Clean HTML from EU taxonomy data in development database
	@echo "🧹 Cleaning HTML from EU taxonomy data in development..."
	@python3 scripts/clean_eu_taxonomy.py dev

taxonomy-sync-check: ## Check if taxonomies are synced in database
	@echo "🔍 Checking taxonomy sync status..."
	@if docker ps | grep -q "cosmo.*api.*Up"; then \
		echo "🐳 Using Docker container..."; \
		docker exec $$(docker ps --filter "name=cosmo.*api" --format "{{.Names}}" | head -1) \
			sh -c "cd /app && node -e \"const { DataSource } = require('typeorm'); const { TaxonomySector, TaxonomyActivity } = require('./packages/database/dist/entities'); const ds = new DataSource(require('./packages/database/dist/config/typeorm').default); ds.initialize().then(async () => { const sectors = await ds.getRepository(TaxonomySector).count(); const activities = await ds.getRepository(TaxonomyActivity).count(); console.log('📊 Taxonomy Status:'); console.log('   Sectors:', sectors); console.log('   Activities:', activities); console.log('   Countries:', await ds.getRepository(TaxonomySector).createQueryBuilder().select('DISTINCT country', 'country').getRawMany().then(r => r.map(x => x.country).join(', ')); ds.destroy(); });\""; \
	else \
		echo "❌ Docker container not running. Start with: make docker_up_dev"; \
	fi

taxonomy-status: ## Get detailed taxonomy status and update recommendations
	@echo "📊 Getting detailed taxonomy status..."
	@if docker ps | grep -q "cosmo.*api.*Up"; then \
		echo "🐳 Using Docker container..."; \
		docker exec $$(docker ps --filter "name=cosmo.*api" --format "{{.Names}}" | head -1) \
			sh -c "cd /app && wget -qO- http://localhost:4000/taxonomy/status"; \
	else \
		echo "❌ Docker container not running. Start with: make docker_up_dev"; \
	fi

taxonomy-check-updates: ## Check if taxonomies need updates
	@echo "🔍 Checking if taxonomies need updates..."
	@if docker ps | grep -q "cosmo.*api.*Up"; then \
		echo "🐳 Using Docker container..."; \
		docker exec $$(docker ps --filter "name=cosmo.*api" --format "{{.Names}}" | head -1) \
			sh -c "cd /app && wget -qO- http://localhost:4000/taxonomy/check-updates"; \
	else \
		echo "❌ Docker container not running. Start with: make docker_up_dev"; \
	fi

taxonomy-full-sync: ## Complete taxonomy workflow: generate JSONs + sync to DB
	@echo "🔄 Complete taxonomy workflow..."
	@echo "1. Generating JSON files from Excel..."
	@make taxonomy-generate
	@echo "2. Syncing LATAM taxonomies to database..."
	@make taxonomy-sync-latam
	@echo "3. Syncing EU taxonomy to database..."
	@make taxonomy-sync-eu
	@echo "✅ Complete taxonomy sync finished!"

# ----------------------------------------
# ��� Docker
# ----------------------------------------

docker_up: ## Start Docker containers
	docker compose up -d

docker_build: ## Build Docker containers
	docker compose build

docker_reset: ## Reset Docker with volume removal and rebuild
	docker compose down -v && docker compose up -d --build

docker_up_dev: ## Start Docker containers
	docker compose -f docker-compose.dev.yml up -d

docker_build_dev: ## Build Docker containers
	docker compose -f docker-compose.dev.yml build

docker_reset_dev: ## Reset Docker with volume removal and rebuild (migrations run automatically)
	@echo "🔄 Resetting Docker containers..."
	docker compose -f docker-compose.dev.yml down -v
	docker compose -f docker-compose.dev.yml up -d --build
	@echo "✅ Docker reset complete - migrations will run automatically on startup"

# ----------------------------------------
# 🗄️ Database Operations
# ----------------------------------------

db-migrate: ## Run database migrations
	@echo "🔄 Running database migrations..."
	@if docker ps | grep -q "cosmo.*api.*Up"; then \
		echo "🐳 Using Docker container..."; \
		docker exec $$(docker ps --filter "name=cosmo.*api" --format "{{.Names}}" | head -1) \
			sh -c "cd /app/packages/database && yarn build && npx typeorm migration:run -d dist/config/typeorm.js"; \
	else \
		echo "🏠 Using local environment..."; \
		cd packages/database && yarn build && DATABASE_HOST=localhost npx typeorm migration:run -d dist/config/typeorm.js; \
	fi

db-migrate-local: ## Run database migrations on local environment (requires local postgres)
	@echo "🔄 Running database migrations on local environment..."
	cd packages/database && yarn build && DATABASE_HOST=localhost npx typeorm migration:run -d dist/config/typeorm.js

db-migrate-docker: ## Run database migrations in Docker container
	@echo "🔄 Running database migrations in Docker container..."
	@if docker ps | grep -q "cosmo.*api.*Up"; then \
		docker exec $$(docker ps --filter "name=cosmo.*api" --format "{{.Names}}" | head -1) \
			sh -c "cd /app/packages/database && yarn build && npx typeorm migration:run -d dist/config/typeorm.js"; \
	else \
		echo "❌ Docker container not running. Start with: make docker_up_dev"; \
	fi

db-generate: ## Generate new migration from entity changes
	@echo "📝 Generating new migration..."
	cd packages/database && yarn db:generate src/migrations/$(name)

db-revert: ## Revert last migration
	@echo "⏪ Reverting last migration..."
	cd packages/database && yarn db:revert

db-create-migration: ## Create new empty migration file
	@echo "📄 Creating new migration file..."
	@read -p "Enter migration name: " name; \
	cd packages/database && yarn migration:create src/migrations/$$name

# ----------------------------------------
# 🗄️ Database Operations (Remote - Hetzner)
# ----------------------------------------

# ----------------------------------------
# 🗄️ Database Backups
# ----------------------------------------

backup-db: ## Create full DB backup (local)
	./scripts/backup_db.sh local

backup-schema: ## Create schema-only backup (local)
	./scripts/backup_db.sh local --schema-only

backup-db-prod: ## Create full DB backup (production)
	./scripts/backup_db.sh prod

backup-schema-prod: ## Create schema-only backup (production)
	./scripts/backup_db.sh prod --schema-only

backup-db-dev: ## Create full DB backup (development)
	./scripts/backup_db.sh dev

backup-schema-dev: ## Create schema-only backup (development)
	./scripts/backup_db.sh dev --schema-only

backup-db-all: ## Create backups for all environments
	@echo "🔄 Creating backups for all environments..."
	@make backup-db
	@make backup-db-prod
	@make backup-db-dev
	@echo "✅ All backups completed!"

backup-list: ## List all available backups
	@echo "📋 Available backups:"
	@ls -la backups/ 2>/dev/null || echo "No backups found"
	@ls -la scripts/tmp/ 2>/dev/null || echo "No schema dumps found"

backup-clean: ## Clean old backups (older than 30 days)
	@echo "🧹 Cleaning old backups..."
	@find backups/ -name "cosmo_backup_*.sql" -mtime +30 -delete 2>/dev/null || true
	@find scripts/tmp/ -name "schema_dump_*.sql" -mtime +30 -delete 2>/dev/null || true
	@echo "✅ Cleanup completed!"

db-migrate-hetzner: ## Run database migrations on Hetzner server
	@echo "🔄 Running database migrations on Hetzner server..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && ./scripts/run-migrations.sh"

db-migrate-hetzner-force: ## Force run migrations using script
	@echo "🔄 Force running database migrations with script..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml exec -T api yarn workspace @cosmo/database run db:migrate"

db-sync-hetzner: ## Enable synchronize temporarily to create tables
	@echo "🔄 Enabling database synchronization temporarily..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && echo 'ENABLE_DB_SYNC=true' >> .env && docker compose -f docker-compose.hetzner.yml restart api && sleep 20 && sed -i '/ENABLE_DB_SYNC=true/d' .env && docker compose -f docker-compose.hetzner.yml restart api"

db-reset-hetzner: ## Reset database (WARNING: destroys all data)
	@echo "⚠️  WARNING: This will destroy all database data!"
	@read -p "Are you sure? Type 'yes' to continue: " confirm; \
	if [ "$$confirm" = "yes" ]; then \
		ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
			"cd /app && docker compose -f docker-compose.hetzner.yml down && rm -rf /mnt/hetzner-volume/postgres && docker compose -f docker-compose.hetzner.yml up -d"; \
	else \
		echo "❌ Operation cancelled"; \
	fi

db-generate-hetzner: ## Generate new migration on Hetzner server  
	@echo "📝 Generating new migration on Hetzner server..."
	@echo "⚠️  Warning: This should typically be done locally and committed"
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && yarn workspace @cosmo/database run db:generate"

db-revert-hetzner: ## Revert last migration on Hetzner server
	@echo "⏪ Reverting last migration on Hetzner server..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && POSTGRES_USER=cosmo_prod_user POSTGRES_PASSWORD=bpHTi6U4uJaEmUnNRuevxFAas3OPGyRi POSTGRES_DB=cosmo_production DATABASE_HOST=localhost DATABASE_PORT=5432 yarn workspace @cosmo/database run db:revert"

db-status-hetzner: ## Check database migration status on Hetzner
	@echo "📊 Checking database status on Hetzner server..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml exec -T postgres psql -U \$$POSTGRES_USER -d \$$POSTGRES_DB -c 'SELECT * FROM migrations ORDER BY timestamp DESC LIMIT 5;'"

db-tables-hetzner: ## List all tables in Hetzner database
	@echo "📋 Listing tables in Hetzner database..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml exec -T postgres psql -U cosmo_prod_user -d cosmo_production -c '\dt'"

db-connect-hetzner: ## Connect to Hetzner database interactively
	@echo "🔌 Connecting to Hetzner database..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml exec postgres psql -U cosmo_prod_user -d cosmo_production"

db-backup-hetzner: ## Create database backup on Hetzner
	@echo "💾 Creating database backup on Hetzner..."
	ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 \
		"cd /app && docker compose -f docker-compose.hetzner.yml exec -T postgres pg_dump -U cosmo_prod_user cosmo_production > backup_$(shell date +%Y%m%d_%H%M%S).sql && echo 'Backup created: backup_$(shell date +%Y%m%d_%H%M%S).sql'"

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
