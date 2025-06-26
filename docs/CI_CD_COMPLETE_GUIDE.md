# 🚀 CI/CD Automatizado para Cosmo-web

## 📋 Resumen del Sistema

**✅ SISTEMA CI/CD COMPLETO IMPLEMENTADO**

### **🎯 Funcionamiento:**

- **Trigger:** Push a branch `main` o ejecución manual
- **Testing:** Lint, tests y build verification automáticos
- **Deployment:** Despliegue automático a Hetzner
- **Monitoring:** Health checks y notificaciones
- **Node.js:** Versión extraída dinámicamente desde `package.json`

---

## ⚙️ Arquitectura del Workflow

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

## 📁 Archivos del CI/CD

### **Workflow Principal**

- `.github/workflows/hetzner-deploy.yml` ⭐ - Workflow completo de CI/CD

### **Scripts de Soporte**

- `scripts/get-node-version.sh` ⭐ - Extracción de versión de Node.js
- `scripts/deploy-simple.sh` 🔄 - Reutilizado por CI/CD

### **Documentación**

- `CI_CD_SECRETS_SETUP.md` 📖 - Guía de configuración de secrets
- `CI_CD_COMPLETE_GUIDE.md` 📖 - Este documento

### **Comandos en Makefile**

```bash
make ci-check-setup      # Verificar prerequisitos
make ci-test-ssh         # Probar conexión SSH
make ci-node-version     # Mostrar versión de Node.js
```

---

## 🔧 Configuración Requerida

### **1. GitHub Secrets (REQUERIDO)**

```
HETZNER_SSH_KEY         → Clave SSH privada completa
HETZNER_ENV_CONTENT     → Contenido completo de env.hetzner.production
```

### **2. GitHub Environment (OPCIONAL)**

```
Nombre: hetzner-production
URL: http://116.203.234.222
Protecciones: Solo branch main
```

---

## 🚀 Cómo Usar el CI/CD

### **Deployment Automático**

```bash
# Cualquier push a main triggerea el deployment
git add .
git commit -m "feat: new feature"
git push origin main

# ⏳ GitHub Actions se ejecuta automáticamente
# ✅ Deployment completo en ~5-10 minutos
```

### **Deployment Manual**

```
1. Ir a GitHub → Actions
2. Seleccionar "🚀 Deploy to Hetzner Production"
3. Click "Run workflow"
4. Seleccionar branch "main"
5. Click "Run workflow"
```

### **Monitoreo en Tiempo Real**

```
GitHub → Actions → [Workflow en ejecución] → Ver logs live
```

---

## 🏗️ Jobs del Workflow

### **🧪 Test Job**

- ✅ Extrae versión de Node.js dinámicamente
- ✅ Instala dependencias con cache
- ✅ Ejecuta linting
- ✅ Ejecuta tests
- ✅ Valida builds de web y api

### **🚀 Deploy Job**

- ✅ Configura SSH con secrets
- ✅ Sincroniza código al servidor
- ✅ Crea archivo de entorno
- ✅ Ejecuta backup pre-deployment
- ✅ Reconstruye containers
- ✅ Verifica health del sitio

### **📢 Notification Jobs**

- ✅ Notifica éxito con detalles
- ✅ Notifica fallos con logs
- 🔄 Preparado para Slack/Discord/Teams

---

## 🎛️ Versión Dinámica de Node.js

### **Implementación Inteligente:**

```bash
# El workflow extrae automáticamente desde package.json:
"engines": {
  "node": ">=22.0.0"  →  Usa Node.js 22
}

# Script robusto con fallbacks:
./scripts/get-node-version.sh  →  Siempre devuelve versión válida
```

### **Ventajas:**

- ✅ Sincronización automática con package.json
- ✅ No hay versiones hardcodeadas
- ✅ Fallback a versión estable (22)
- ✅ Limpieza automática de símbolos (>=, ^, ~)

---

## 🔒 Seguridad Implementada

### **SSH Security**

- ✅ Clave SSH dedicada para CI/CD
- ✅ SSH key scan para known_hosts
- ✅ Conexión encriptada end-to-end

### **Secrets Management**

- ✅ Variables sensibles en GitHub Secrets
- ✅ No hay credenciales en el código
- ✅ Separación por environments

### **Server Security**

- ✅ Backup automático pre-deployment
- ✅ Health checks post-deployment
- ✅ Rollback manual disponible

---

## 📊 Métricas y Monitoreo

### **Tiempo de Deployment**

- 🧪 Tests: ~2-3 minutos
- 🚀 Deployment: ~3-5 minutos
- 🏥 Health Check: ~30 segundos
- **⏱️ Total: ~5-10 minutos**

### **Health Checks**

- ✅ Verificación HTTP del sitio
- ✅ Estado de containers Docker
- ✅ Logs de errores automáticos
- ✅ Notificaciones de fallo

---

## 🆘 Troubleshooting

### **Comandos de Diagnóstico**

```bash
# Verificar prerequisitos locales
make ci-check-setup

# Probar conexión SSH
make ci-test-ssh

# Verificar versión de Node.js
make ci-node-version

# Deployment manual (fallback)
make deploy
```

### **Errores Comunes**

#### **SSH Permission Denied**

```bash
# Verificar clave SSH
cat ~/.ssh/id_rsa_hetzner

# Verificar en servidor
ssh-copy-id -i ~/.ssh/id_rsa_hetzner.pub root@116.203.234.222
```

#### **Environment Variables Missing**

```bash
# Verificar archivo local
cat env.hetzner.production

# Re-copiar a GitHub secrets
make ci-show-env
```

#### **Health Check Failed**

```bash
# Verificar estado manual
make deploy-status

# Ver logs
make deploy-logs
```

---

## 🔮 Extensiones Futuras

### **Notificaciones Avanzadas**

```yaml
# Agregar a secrets de GitHub:
SLACK_WEBHOOK_URL      → Notificaciones a Slack
DISCORD_WEBHOOK_URL    → Notificaciones a Discord
TEAMS_WEBHOOK_URL      → Notificaciones a Teams
```

### **Environments Múltiples**

```yaml
# Crear workflows adicionales:
.github/workflows/staging-deploy.yml    → Staging environment
.github/workflows/preview-deploy.yml    → Preview deployments
```

### **Testing Avanzado**

```yaml
# Agregar al workflow:
- E2E testing con Playwright
- Visual regression testing
- Performance testing
- Security scanning
```

---

## ✅ Checklist de Configuración

### **Setup Inicial**

- [ ] Configurar `HETZNER_SSH_KEY` en GitHub Secrets
- [ ] Configurar `HETZNER_ENV_CONTENT` en GitHub Secrets
- [ ] Crear environment `hetzner-production` (opcional)
- [ ] Verificar `make ci-check-setup`

### **Primera Ejecución**

- [ ] Push a main o ejecutar manualmente
- [ ] Verificar logs en GitHub Actions
- [ ] Confirmar sitio funcionando: http://116.203.234.222
- [ ] Verificar notificaciones

### **Uso Diario**

- [ ] Push cambios a main
- [ ] Monitor workflow en GitHub Actions
- [ ] Verificar deployment exitoso
- [ ] Usar `make deploy-logs` si hay problemas

**🎉 CI/CD COMPLETO Y LISTO PARA USAR**
