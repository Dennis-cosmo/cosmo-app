# Cosmo - AI Agent Instructions

## 🏗️ Architecture Overview

Cosmo is a **SaaS B2B sustainable finance platform** built as a TurboRepo monorepo that automates expense tracking and ESG compliance for European companies.

**Core Structure:**

```
apps/
├── web/         # Next.js 14 frontend (port 3000)
└── api/         # NestJS backend (port 4000)
packages/
├── database/    # TypeORM entities & migrations
├── shared/      # Types, constants, utilities
├── ui/          # Reusable components
└── connectors/  # ERP integrations (SAP, QuickBooks, etc.)
```

## 🔧 Development Workflow

### Environment Management

- **CRITICAL:** Always use `scripts/env-loader.js` for environment loading
- **Development:** Use `yarn dev` (loads `.env` + `.env.local`)
- **Production:** Uses `.env.hetzner.production` automatically
- **Docker:** `docker-compose up` for full local stack

### Key Commands

```bash
# Full development stack
yarn dev                    # Starts both apps with env loading
docker-compose up -d       # Postgres + Redis + full stack

# Individual services
yarn dev:web               # Frontend only
yarn dev:api               # Backend only
cd packages/database && yarn db:migrate  # Run migrations

# Production deployment
make deploy                # Automated Hetzner deployment
make hetzner:status        # Check deployment status
```

## 🎯 Project-Specific Patterns

### 1. EU Taxonomy Integration

- **Key Component:** `EUTaxonomySelector.tsx` - Complex sector/activity selection with search
- **Data Flow:** `useTaxonomy` hooks → API `/taxonomy/` endpoints → PostgreSQL
- **Pattern:** Activities are filtered by selected sectors, max 3 activities per user

### 2. Multi-User Type Architecture

```typescript
// User types define different UI experiences
enum RegistrationType {
  COMPANY = "company", // Standard business users
  BANK = "bank", // Banking interface
  INVESTMENT = "investment", // Investment management
}
```

- **Layout Pattern:** `apps/web/src/app/investors/layout.client.tsx` shows conditional navigation based on user type
- **Authentication:** NextAuth with custom session provider in `layout.tsx`

### 3. AI Classification System

- **Location:** `apps/api/src/ai/`
- **Providers:** OpenAI + DeepSeek with factory pattern
- **Pattern:** Expense classification with caching via Redis
- **Usage:** POST `/ai/classify-expense` with automatic taxonomy mapping

### 4. ERP Connector Architecture

- **Shared Types:** `packages/shared/src/types/erp.types.ts`
- **Constants:** `packages/shared/src/constants/erp.constants.ts`
- **Supported ERPs:** SAP, QuickBooks, Oracle, Xero, Microsoft Dynamics
- **Pattern:** OAuth2 flow with token management and field mapping

### 5. Internationalization (i18n)

- **Structure:** `apps/web/src/locales/{en,es}/common.json`
- **Hook:** `useTranslation()` custom hook (not react-i18next directly)
- **Pattern:** Nested JSON with dot notation: `t("auth.register_form.step_content.taxonomy.title")`

## 🔗 Data Flow Patterns

### Database Entities Pattern

```typescript
// All entities follow this pattern:
@Entity("table_name")
export class EntityName {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### API Module Structure

```typescript
// Every API module follows NestJS pattern:
@Module({
  imports: [TypeOrmModule.forFeature([Entity])],
  controllers: [Controller],
  providers: [Service],
  exports: [Service],
})
```

### Frontend State Management

- **Global State:** Zustand stores (minimal usage)
- **Server State:** React Query with custom hooks
- **Form State:** React Hook Form with Zod validation
- **Pattern:** Custom hooks in `hooks/` directory

## 🚀 Deployment & Infrastructure

### Docker Configuration

- **Development:** `docker-compose.dev.yml` with hot reload
- **Production:** `docker-compose.hetzner.yml` optimized builds
- **Pattern:** Multi-stage Dockerfiles with workspace-aware builds

### Environment Variables

```bash
# Database (required)
DATABASE_URL=postgresql://user:pass@host:5432/db
DATABASE_HOST=localhost
DATABASE_PORT=5432

# Redis (required)
REDIS_URL=redis://localhost:6379

# AI Services (optional)
OPENAI_API_KEY=sk-...
DEEPSEEK_API_KEY=dk-...

# NextAuth (required for auth)
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
```

### Production Deployment

- **Target:** Hetzner Cloud (GDPR compliant)
- **Process:** `scripts/deploy-hetzner.sh` automated pipeline
- **Pattern:** Zero-downtime with database migration safety
- **Monitoring:** Health checks on `/health` endpoints

## 🎨 UI/UX Patterns

### Design System

- **Colors:** Custom "cosmo" and "eco-green" palette in Tailwind
- **Components:** Shared in `packages/ui/` but mostly local to apps
- **Pattern:** Dark theme with cosmic/space aesthetic
- **Responsive:** Mobile-first with `sm:`, `md:`, `lg:` breakpoints

### Key UI Components

- `EUTaxonomySelector`: Complex multi-step selection with search
- `Button`: Variant-based with consistent styling
- `LanguageSelector`: i18n switching component

## ⚠️ Critical Implementation Notes

1. **Always use workspace-relative imports:**

   ```typescript
   import { User } from "@cosmo/database";
   import { API_ROUTES } from "@cosmo/shared";
   ```

2. **Database migrations:** Use TypeORM CLI in `packages/database`:

   ```bash
   cd packages/database
   yarn db:generate -n MigrationName
   yarn db:migrate
   ```

3. **Environment loading:** Never start apps without `scripts/env-loader.js`

4. **Type safety:** Project uses strict TypeScript - fix type errors before deployment

5. **Monorepo builds:** Use TurboRepo commands (`yarn build`) for optimized builds across workspaces

## 🔍 Debugging & Testing

- **API Documentation:** Swagger UI at `http://localhost:4000/api/docs`
- **Database Access:** Use `docker-compose exec postgres psql -U postgres -d cosmo`
- **Logs:** `docker-compose logs -f [service_name]`
- **Hot Reload:** Both frontend and backend support hot reload in development

This platform bridges sustainability reporting with financial data, so always consider ESG compliance and EU taxonomy requirements when implementing features.
