# 🌍 Cosmo - Sustainable Finance Platform

> **Enterprise SaaS platform for automated ESG expense tracking and sustainability compliance**

[![Node.js](https://img.shields.io/badge/Node.js-22.x-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14.x-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red.svg)](https://nestjs.com/)
[![License](https://img.shields.io/badge/License-Proprietary-orange.svg)](LICENSE)

## 📋 Overview

Cosmo is a B2B SaaS platform that automates expense tracking and sustainability monitoring, providing companies with the tools needed to comply with European ESG (Environmental, Social, Governance) regulations. The platform offers intelligent classification of green/non-green transactions using AI, ERP integrations, and automated regulatory reporting.

### 🎯 Key Features

- **🤖 AI-Powered Expense Classification** - Automatic green/non-green transaction categorization
- **📊 ESG Compliance Reporting** - Automated reports for European sustainability regulations
- **🔗 ERP Integrations** - Seamless connection with SAP, QuickBooks, Xero, and more
- **🌱 Carbon Footprint Analysis** - Comprehensive sustainability scoring and tracking
- **🏢 Multi-Organization Support** - Enterprise-ready with role-based access control
- **🌍 Multi-Country Taxonomies** - Support for EU, Colombia, Costa Rica, and Panama taxonomies

## 🏗️ Architecture

This project uses a **monorepo architecture** with TurboRepo for efficient builds and dependency management:

```
cosmo/
├── apps/
│   ├── web/                 # Next.js 14 Frontend Application
│   └── api/                 # NestJS 10 Backend API
├── packages/
│   ├── database/            # TypeORM entities and migrations
│   ├── shared/              # Shared types, constants, and utilities
│   ├── ui/                  # Reusable UI components
│   └── connectors/          # ERP integration connectors
├── taxonomies/              # ESG taxonomy data processing
├── scripts/                 # Build and deployment scripts
└── docs/                    # Project documentation
```

## 🚀 Quick Start

### Prerequisites

- **Node.js**: 22.x or higher
- **Yarn**: 1.22.x or higher
- **Docker & Docker Compose**: For local development
- **Git**: For version control

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/SimplyCosmo/CosmoWeb.git
   cd Cosmo-web
   ```

2. **Install dependencies**

   ```bash
   yarn install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.sample .env
   # Edit .env with your configuration
   ```

4. **Start the development environment**

   ```bash
   # Option 1: Full Docker setup (Recommended)
   make docker_up_dev

   # Option 2: Reset and rebuild containers
   make docker_reset_dev

   # Option 3: Local development (requires local PostgreSQL/Redis)
   yarn dev
   ```

### Development URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **API Documentation**: http://localhost:4000/api
- **Health Check**: http://localhost:4000/health

## 🛠️ Development

> **💡 Tip**: Run `make help` to see all available commands with descriptions.

### Available Commands

```bash
# 🆘 Help
make help                  # Show all available commands

# 🚀 Development
make docker_up_dev         # Start development environment with Docker
make docker_build_dev      # Build development containers
make docker_reset_dev      # Reset and rebuild development containers

# 🗄️ Database Operations
make db-migrate            # Run database migrations
make db-migrate-local      # Run migrations on local environment
make db-migrate-docker     # Run migrations in Docker container
make db-generate           # Generate new migration
make db-revert             # Revert last migration

# 🚀 Deployment (Hetzner)
make deploy                # Deploy to production
make deploy-status         # Check deployment status
make deploy-logs           # Monitor deployment logs
make deploy-restart        # Restart all services
make deploy-rebuild        # Rebuild and redeploy everything
make deploy-backup         # Create manual backup
make deploy-health         # Check system health

# 🔄 Taxonomy Management
make taxonomy-generate     # Generate clean taxonomy JSON files
make taxonomy-check        # Check Excel file structure
make taxonomy-install-deps # Install Python dependencies
make taxonomy-clean        # Clean generated files

# 🔐 Security
make generate-secrets      # Generate new production secrets

# 📋 API Documentation
make api-docs              # Open Swagger documentation
make postman-all           # Generate complete Postman setup
```

### Project Structure

#### Apps

- **`apps/web/`** - Next.js frontend application
  - React 18 with TypeScript
  - TailwindCSS for styling
  - NextAuth.js for authentication
  - React Query for data fetching
  - i18next for internationalization

- **`apps/api/`** - NestJS backend API
  - RESTful API with OpenAPI/Swagger
  - TypeORM for database management
  - JWT authentication
  - Rate limiting and security
  - AI integration for expense classification

#### Packages

- **`packages/database/`** - Database layer
  - TypeORM entities and migrations
  - Database configuration
  - Seed data and fixtures

- **`packages/shared/`** - Shared utilities
  - Common types and interfaces
  - Utility functions
  - Constants and configurations

- **`packages/ui/`** - UI components
  - Reusable React components
  - Design system components
  - Styled with TailwindCSS

- **`packages/connectors/`** - External integrations
  - ERP system connectors
  - Third-party API integrations
  - Data transformation utilities

## 📚 Documentation

### Core Documentation

- **[API Documentation](./docs/api/)** - Backend API reference and guides
- **[Frontend Guide](./docs/frontend/)** - Frontend development and components
- **[Database Schema](./docs/database/)** - Database design and migrations
- **[Deployment Guide](./docs/deployment/)** - Production deployment instructions

### Feature Documentation

- **[ESG Taxonomies](./docs/taxonomies/)** - Sustainability classification systems
- **[ERP Integrations](./docs/integrations/)** - Third-party system connections
- **[AI Classification](./docs/ai/)** - Machine learning expense categorization
- **[Security & Authentication](./docs/security/)** - Security measures and auth flow

### Development Guides

- **[Contributing Guidelines](./docs/contributing/)** - How to contribute to the project
- **[Testing Strategy](./docs/testing/)** - Testing approach and best practices
- **[Code Style Guide](./docs/style-guide/)** - Coding standards and conventions
- **[Performance Optimization](./docs/performance/)** - Performance best practices

## 🌍 Environment Configuration

### Required Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/cosmo

# Redis
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-jwt-secret
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:4000

# AI Services
OPENAI_API_KEY=your-openai-key

# ERP Integrations
QUICKBOOKS_CLIENT_ID=your-quickbooks-client-id
QUICKBOOKS_CLIENT_SECRET=your-quickbooks-client-secret
SAP_CLIENT_ID=your-sap-client-id
```

### Environment Files

- **`.env`** - Local development (not committed)
- **`.env.sample`** - Template for required variables
- **`.env.docker.dev`** - Docker development environment
- **`.env.hetzner.production`** - Production deployment

## 🔄 Taxonomy Management

The platform supports multiple ESG taxonomies for different regions. Use these commands to manage taxonomy data:

```bash
# Generate clean taxonomy JSON files from Excel sources
make taxonomy-generate

# Check Excel file structure and sheets
make taxonomy-check

# Install Python dependencies for taxonomy scripts
make taxonomy-install-deps

# Clean generated taxonomy files
make taxonomy-clean

# Extract specific country data
make taxonomy-extract-co      # Colombia only
make taxonomy-extract-latam   # Panama and Costa Rica
```

## 🧪 Testing

### Running Tests

```bash
# All tests
yarn test

# Specific test suites
yarn workspace @cosmo/api test
yarn workspace @cosmo/web test

# Test coverage
yarn test:coverage

# E2E tests
yarn test:e2e
```

### Test Structure

- **Unit Tests** - Individual component and service testing
- **Integration Tests** - API endpoint and database integration testing
- **E2E Tests** - Full user workflow testing
- **Performance Tests** - Load and stress testing

## 🚀 Deployment

### Production Deployment

The application is deployed on Hetzner Cloud with the following architecture:

- **Load Balancer** - Nginx with SSL termination
- **Application Servers** - Docker containers with auto-scaling
- **Database** - PostgreSQL with automated backups
- **Cache** - Redis for session and data caching
- **Storage** - S3-compatible object storage

### Deployment Commands

```bash
# Deploy to production
make deploy

# Check deployment status
make deploy-status

# View deployment logs
make deploy-logs

# Restart services
make deploy-restart

# Rebuild and redeploy
make deploy-rebuild

# Create backup
make deploy-backup

# Check system health
make deploy-health
```

### CI/CD Pipeline

- **GitHub Actions** - Automated testing and deployment
- **Docker** - Containerized application deployment
- **Automated Backups** - Daily database and file backups
- **Health Monitoring** - Automated health checks and alerts

## 🔧 Troubleshooting

### Common Issues

#### Database Connection Issues

```bash
# Check database status
make deploy-status

# Run database migrations
make db-migrate

# Reset development database
make docker_reset_dev
```

#### API Startup Issues

```bash
# Check API logs
make deploy-logs

# Rebuild and restart services
make deploy-rebuild

# Check system health
make deploy-health
```

#### Frontend Build Issues

```bash
# Clear Next.js cache
rm -rf apps/web/.next

# Reinstall dependencies
yarn install

# Reset development environment
make docker_reset_dev
```

### Getting Help

1. **Check the logs** - Use `docker compose logs` to view service logs
2. **Review documentation** - Check the relevant documentation sections
3. **Search issues** - Look for similar issues in the project repository
4. **Create an issue** - Report bugs or request features

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](./docs/contributing/) for details on:

- Code style and standards
- Pull request process
- Testing requirements
- Documentation updates

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch** - `git checkout -b feature/amazing-feature`
3. **Make your changes** - Follow the coding standards
4. **Add tests** - Ensure all new code is tested
5. **Update documentation** - Keep docs in sync with changes
6. **Submit a pull request** - Include detailed description

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

- **Documentation**: Check the [docs](./docs/) directory
- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Use GitHub Discussions for questions
- **Email**: Contact the development team directly

---

**Built with ❤️ by the Cosmo Team**

_Empowering businesses to achieve sustainability goals through intelligent expense management and ESG compliance._
