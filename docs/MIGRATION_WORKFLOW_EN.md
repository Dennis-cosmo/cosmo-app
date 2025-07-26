# 🗄️ Migration Workflow - Cosmo

## 📋 Summary

This document describes the optimized migration workflow for the Cosmo project, especially for deployment on Hetzner.

## 🚀 Migration Flow

### **Correct Configuration**

- **Configuration file**: `packages/database/src/config/typeorm.ts`
- **Compiled to**: `packages/database/dist/config/typeorm.js`
- **Scripts use**: The compiled version (JavaScript)
- **Entities and migrations**: TypeScript that gets compiled

### **Available Commands**

#### From project root (RECOMMENDED)
```bash
yarn db:build          # Build database package
yarn db:migrate        # Run pending migrations
yarn db:generate       # Generate new migration
yarn db:show           # Show migration status
yarn db:revert         # Revert last migration
yarn db:create         # Create empty migration
yarn db:setup          # Build + run migrations
```

#### From database package
```bash
cd packages/database
yarn db:migrate
yarn db:generate
```

## 🔧 Deployment Scripts

### **1. deploy-migrations.sh**
Main script to run migrations in production:

```bash
bash scripts/deploy-migrations.sh
```

**Functions:**
- ✅ Configures database package `.env` with Hetzner connection string
- ✅ Builds the package (TypeScript → JavaScript)
- ✅ Verifies compiled configuration
- ✅ Runs pending migrations
- ✅ Shows final migration status

### **2. verify-database.sh**
Script to verify database state:

```bash
bash scripts/verify-database.sh
```

**Functions:**
- ✅ Verifies database connection
- ✅ Shows migration status
- ✅ Verifies TypeORM configuration

## 🌐 GitHub Actions Workflow

### **Automated Process**

1. **File deployment** → Copy code to server
2. **Environment setup** → Load Hetzner variables
3. **Migration execution** → `bash scripts/deploy-migrations.sh`
4. **Verification** → `bash scripts/verify-database.sh`
5. **Service restart** → API with applied changes

### **Critical Variables**

```bash
DATABASE_URL=postgresql://user:pass@host:port/db
NODE_ENV=production
```

## 🛠️ Local Development

### **Initial Setup**

1. **Create .env file**:
```bash
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/cosmo_dev
NODE_ENV=development
```

2. **Start database**:
```bash
docker-compose -f docker-compose.dev.yml up postgres -d
```

3. **Run migrations**:
```bash
yarn db:setup
```

### **Generate New Migration**

```bash
# Create empty migration
yarn db:create -- src/migrations/MigrationName

# Generate automatic migration (based on entity changes)
yarn db:generate -- src/migrations/MigrationName
```

## 🔍 Troubleshooting

### **Error: "Cannot find module '@cosmo/shared'"**
```bash
# Solution: Build packages in order
yarn build  # Builds all packages
yarn db:migrate
```

### **Error: "TypeScript enum is not supported"**
```bash
# Solution: Use compiled configuration
yarn db:build  # Compiles TypeScript to JavaScript
yarn db:migrate
```

### **Error: "relation does not exist"**
```bash
# Solution: Verify migration order
yarn db:show  # Check current status
yarn db:migrate  # Run pending migrations
```

### **Error: "type already exists"**
```bash
# Solution: Migrations are already fixed to handle duplicates
# If it persists, check specific migrations
```

## 📊 Migration Status

### **Check Status**
```bash
yarn db:show
```

**Expected output:**
```
✅ Dev mode: Loaded config from root .env
🔗 Using DATABASE_URL connection
🗄️ TypeORM config loaded for environment: development
[✓] CreateInitialSchema1714249800000
[✓] AddEUTaxonomyFields1714330000000
[ ] PendingMigration
```

### **Executed vs Pending Migrations**
- `[✓]` = Migration executed
- `[ ]` = Migration pending

## 🚨 Important Notes

1. **Always build before migrating**: `yarn db:build`
2. **Use scripts from root**: `yarn db:migrate` (not from packages/database)
3. **Verify .env**: Ensure DATABASE_URL is configured
4. **Backup before migrations**: Especially in production
5. **Check logs**: In case of errors, review detailed logs

## 🔄 Rollback

### **Revert Last Migration**
```bash
yarn db:revert
```

### **Revert Multiple Migrations**
```bash
# Execute multiple times
yarn db:revert
yarn db:revert
yarn db:revert
```

## 📝 Logs and Debugging

### **Enable Detailed Logs**
```bash
# In packages/database/src/config/typeorm.ts
logging: ["query", "error", "warn"]
```

### **View Migration Logs**
```bash
yarn db:migrate 2>&1 | tee migration.log
```

---

**Last updated**: $(date)
**Version**: 2.0 - Workflow optimized for Hetzner 