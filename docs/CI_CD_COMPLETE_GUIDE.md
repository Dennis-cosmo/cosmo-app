# 🚀 Automated CI/CD for Cosmo-web

## 📋 System Overview

**✅ COMPLETE CI/CD SYSTEM IMPLEMENTED**

### **🎯 How it works:**

- **Trigger:** Push to `main` branch or manual execution
- **Testing:** Automated lint, tests and build verification
- **Deployment:** Automatic deployment to Hetzner
- **Monitoring:** Health checks and notifications
- **Node.js:** Version dynamically extracted from `package.json`

---

## ⚙️ Workflow Architecture

```mermaid
graph TD
    A[Push to main] --> B[🧪 Test Job]
    B --> C[📥 Checkout code]
    C --> D[🔍 Extract Node.js version]
    D --> E[📦 Setup Node.js dynamic]
    E --> F[📥 Install dependencies]
    F --> G[🔍 Lint check]
    G --> H[🧪 Run tests]
    H --> I[🏗️ Build check]
    I --> J[🚀 Deploy Job]
    J --> K[🔑 Setup SSH]
    K --> L[📋 Create env file]
    L --> M[🚀 Deploy to Hetzner]
    M --> N[🏥 Health Check]
    N --> O[📊 Success Notification]
    N --> P[🚨 Failure Notification]
```

---

## 📁 CI/CD Files

### **Main Workflow**

- `.github/workflows/hetzner-deploy.yml` ⭐ - Complete CI/CD workflow

### **Support Scripts**

- `scripts/get-node-version.sh` ⭐ - Node.js version extraction
- `scripts/deploy-simple.sh` 🔄 - Reused by CI/CD

### **Documentation**

- `CI_CD_SECRETS_SETUP.md` 📖 - Secrets configuration guide
- `CI_CD_COMPLETE_GUIDE.md` 📖 - This document

### **Makefile Commands**

```bash
make ci-check-setup      # Verify prerequisites
make ci-test-ssh         # Test SSH connection
make ci-node-version     # Show Node.js version
```

---

## 🔧 Required Configuration

### **1. GitHub Secrets (REQUIRED)**

```
HETZNER_SSH_KEY         → Complete private SSH key
HETZNER_ENV_CONTENT     → Complete content of .env.hetzner.production
```

### **2. GitHub Environment (OPTIONAL)**

```
Name: hetzner-production
URL: http://116.203.234.222
Protections: Main branch only
```

---

## 🚀 How to Use CI/CD

### **Automatic Deployment**

```bash
# Any push to main triggers deployment
git add .
git commit -m "feat: new feature"
git push origin main

# ⏳ GitHub Actions runs automatically
# ✅ Complete deployment in ~5-10 minutes
```

### **Manual Deployment**

```
1. Go to GitHub → Actions
2. Select "🚀 Deploy to Hetzner Production"
3. Click "Run workflow"
4. Select "main" branch
5. Click "Run workflow"
```

### **Real-time Monitoring**

```
GitHub → Actions → [Running workflow] → View live logs
```

---

## 🏗️ Workflow Jobs

### **🧪 Test Job**

- ✅ Dynamically extracts Node.js version
- ✅ Installs dependencies with cache
- ✅ Runs linting
- ✅ Runs tests
- ✅ Validates web and api builds

### **🚀 Deploy Job**

- ✅ Configures SSH with secrets
- ✅ Syncs code to server
- ✅ Creates environment file
- ✅ Executes pre-deployment backup
- ✅ Rebuilds containers
- ✅ Verifies site health

### **📢 Notification Jobs**

- ✅ Notifies success with details
- ✅ Notifies failures with logs
- 🔄 Ready for Slack/Discord/Teams

---

## 🎛️ Dynamic Node.js Version

### **Smart Implementation:**

```bash
# Workflow automatically extracts from package.json:
"engines": {
  "node": ">=22.0.0"  →  Uses Node.js 22
}

# Robust script with fallbacks:
./scripts/get-node-version.sh  →  Always returns valid version
```

### **Advantages:**

- ✅ Automatic synchronization with package.json
- ✅ No hardcoded versions
- ✅ Fallback to stable version (22)
- ✅ Automatic cleanup of symbols (>=, ^, ~)

---

## 🔒 Implemented Security

### **SSH Security**

- ✅ Dedicated SSH key for CI/CD
- ✅ SSH key scan for known_hosts
- ✅ End-to-end encrypted connection

### **Secrets Management**

- ✅ Sensitive variables in GitHub Secrets
- ✅ No credentials in code
- ✅ Environment separation

### **Server Security**

- ✅ Automatic pre-deployment backup
- ✅ Post-deployment health checks
- ✅ Manual rollback available

---

## 📊 Metrics and Monitoring

### **Deployment Time**

- 🧪 Tests: ~2-3 minutes
- 🚀 Deployment: ~3-5 minutes
- 🏥 Health Check: ~30 seconds
- **⏱️ Total: ~5-10 minutes**

### **Health Checks**

- ✅ HTTP site verification
- ✅ Docker container status
- ✅ Automatic error logs
- ✅ Failure notifications

---

## 🆘 Troubleshooting

### **Diagnostic Commands**

```bash
# Verify local prerequisites
make ci-check-setup

# Test SSH connection
make ci-test-ssh

# Verify Node.js version
make ci-node-version

# Manual deployment (fallback)
make deploy
```

### **Common Errors**

#### **SSH Permission Denied**

```bash
# Verify SSH key
cat ~/.ssh/id_rsa_hetzner

# Verify on server
ssh-copy-id -i ~/.ssh/id_rsa_hetzner.pub root@116.203.234.222
```

#### **Environment Variables Missing**

```bash
# Verify local file
cat .env.hetzner.production

# Re-copy to GitHub secrets
make ci-show-env
```

#### **Health Check Failed**

```bash
# Verify manual status
make deploy-status

# View logs
make deploy-logs
```

---

## 🔮 Future Extensions

### **Advanced Notifications**

```yaml
# Add to GitHub secrets:
SLACK_WEBHOOK_URL      → Slack notifications
DISCORD_WEBHOOK_URL    → Discord notifications
TEAMS_WEBHOOK_URL      → Teams notifications
```

### **Multiple Environments**

```yaml
# Create additional workflows:
.github/workflows/staging-deploy.yml    → Staging environment
.github/workflows/preview-deploy.yml    → Preview deployments
```

### **Advanced Testing**

```yaml
# Add to workflow:
- E2E testing with Playwright
- Visual regression testing
- Performance testing
- Security scanning
```

---

## ✅ Configuration Checklist

### **Initial Setup**

- [ ] Configure `HETZNER_SSH_KEY` in GitHub Secrets
- [ ] Configure `HETZNER_ENV_CONTENT` in GitHub Secrets
- [ ] Create `hetzner-production` environment (optional)
- [ ] Verify `make ci-check-setup`

### **First Run**

- [ ] Push to main or run manually
- [ ] Verify logs in GitHub Actions
- [ ] Confirm site working: http://116.203.234.222
- [ ] Verify notifications

### **Daily Usage**

- [ ] Push changes to main
- [ ] Monitor workflow in GitHub Actions
- [ ] Verify successful deployment
- [ ] Use `make deploy-logs` if issues

**🎉 CI/CD COMPLETE AND READY TO USE**
