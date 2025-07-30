# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
# Start full development stack (frontend + backend + DB + Redis)
yarn dev

# Start individual services
yarn dev:web                    # Next.js frontend (port 3000)
yarn dev:api                    # NestJS backend (port 4000)

# Docker development (includes PostgreSQL and Redis)
docker-compose up -d            # Full stack in Docker
docker-compose logs -f          # View logs
```

### Database Operations
```bash
# Database migrations (run from packages/database/)
cd packages/database
yarn db:build                   # Build database package
yarn db:migrate                 # Run migrations
yarn db:generate -n MigName     # Generate new migration
yarn db:revert                  # Revert last migration

# Quick database access
docker-compose exec postgres psql -U postgres -d cosmo
```

### Build and Deployment
```bash
# Build for production
yarn build:production

# Lint and format
yarn lint                       # Lint all workspaces
yarn format                     # Format with Prettier

# Testing
yarn test                       # Run all tests
cd apps/api && yarn test        # API tests only
```

### Specialized Tasks
```bash
# Taxonomy management
cd apps/api && yarn taxonomy:populate    # Populate taxonomy data
cd apps/api && yarn taxonomy:sync        # Sync taxonomy via API

# Environment loading (always used internally)
node scripts/env-loader.js && [command]  # All commands use this
```

## Architecture Overview

Cosmo is a SaaS B2B sustainable finance platform built as a TurboRepo monorepo focused on expense tracking and ESG compliance for European companies.

### Core Structure
```
apps/
├── web/         # Next.js 14 frontend with NextAuth, React Query, TailwindCSS
└── api/         # NestJS backend with TypeORM, PostgreSQL, Redis
packages/
├── database/    # TypeORM entities, migrations, database logic
├── shared/      # Shared types, constants, utilities across apps
├── ui/          # Reusable UI components
└── connectors/  # ERP integrations (SAP, QuickBooks, Xero, etc.)
```

### Key Technologies
- **Frontend**: Next.js 14, NextAuth, React Query, TailwindCSS, Zustand
- **Backend**: NestJS 10, TypeORM, PostgreSQL 15, Redis 7, Bull queues
- **AI Services**: OpenAI + DeepSeek with factory pattern for expense classification
- **Infrastructure**: Docker, TurboRepo, AWS S3, Hetzner Cloud (production)

## Core Business Logic

### EU Taxonomy Integration
- Central feature: `EUTaxonomySelector` component for sector/activity selection
- Data flow: Frontend hooks → `/taxonomy/` API endpoints → PostgreSQL
- Users can select max 3 activities per account
- Activities are filtered by selected sectors for compliance

### Multi-User Type System
```typescript
enum RegistrationType {
  COMPANY = "company",     // Standard business users
  BANK = "bank",          // Banking interface
  INVESTMENT = "investment" // Investment management
}
```
- Different UI layouts and features based on user type
- Conditional navigation in `apps/web/src/app/investors/layout.client.tsx`

### AI Classification System
- Location: `apps/api/src/ai/`
- Automatically classifies expenses as green/non-green using AI
- Supports OpenAI and DeepSeek providers
- Redis caching for performance
- Batch processing for large datasets

### ERP Connector Architecture
- Unified integration layer for SAP, QuickBooks, Oracle, Xero, Microsoft Dynamics
- OAuth2 flows with token management
- Automated expense import and classification
- Field mapping and data normalization

## Development Patterns

### Environment Management
- **Critical**: Always use `scripts/env-loader.js` for environment loading
- Development uses `.env` + `.env.local`
- Production uses `.env.hetzner.production`
- TurboRepo manages environment variables across workspaces

### Database Patterns
```typescript
// Standard entity pattern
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
// NestJS module pattern
@Module({
  imports: [TypeOrmModule.forFeature([Entity])],
  controllers: [Controller],
  providers: [Service],
  exports: [Service],
})
export class FeatureModule {}
```

### Frontend State Management
- **Server State**: React Query with custom hooks in `hooks/` directory
- **Global State**: Zustand stores (minimal usage)
- **Form State**: React Hook Form with Zod validation
- **Pattern**: Custom hooks for each feature area

### Internationalization
- Structure: `apps/web/src/locales/{en,es,de}/common.json`
- Custom `useTranslation()` hook (not react-i18next directly)
- Nested JSON with dot notation: `t("auth.register_form.step_content.taxonomy.title")`

## Important Implementation Notes

### Workspace Imports
Always use workspace-relative imports:
```typescript
import { User } from "@cosmo/database";
import { API_ROUTES } from "@cosmo/shared";
import { Button } from "@cosmo/ui";
```

### Database Migrations
Run migrations from the database package:
```bash
cd packages/database
yarn db:generate -n MigrationName
yarn db:migrate
```

### Type Safety
- Project uses strict TypeScript across all workspaces
- Fix type errors before committing changes
- Shared types in `packages/shared/src/types/`

### Testing Strategy
- API: Jest unit tests with supertest for integration
- Web: Focus on custom hooks and utility functions
- Database: Test migrations and entity relationships

### Authentication Flow
- NextAuth with JWT strategy
- Custom session provider in `layout.tsx`
- Two-factor authentication support with backup codes
- Account cleanup service for unverified users

This platform bridges sustainability reporting with financial data - always consider ESG compliance and EU taxonomy requirements when implementing features.