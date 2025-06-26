# 🔐 Configuración de Secrets para CI/CD

## 📋 Secrets Requeridos en GitHub

Para que el workflow de CI/CD funcione correctamente, necesitas configurar estos secrets en tu repositorio de GitHub:

### **Navegación en GitHub:**

```
Tu Repositorio → Settings → Secrets and variables → Actions → New repository secret
```

---

## 🔑 Secrets Necesarios

### **1. HETZNER_SSH_KEY** ⭐

```
Descripción: Clave SSH privada para acceder al servidor Hetzner
Valor: Contenido completo de ~/.ssh/id_rsa_hetzner (clave privada)
```

**Cómo obtenerla:**

```bash
# Mostrar clave privada (copia todo el contenido)
cat ~/.ssh/id_rsa_hetzner
```

**Formato esperado:**

```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAlwAAAAdzc2gtcn...
[muchas líneas más]
-----END OPENSSH PRIVATE KEY-----
```

### **2. HETZNER_ENV_CONTENT** ⭐

```
Descripción: Contenido completo del archivo .env.hetzner.production
Valor: Todo el contenido de .env.hetzner.production
```

**Cómo obtenerlo:**

```bash
# Mostrar contenido del archivo de entorno
cat .env.hetzner.production
```

**Formato esperado:**

```
# ========================================
# COSMO - HETZNER PRODUCTION (GDPR COMPLIANT)
# ========================================

# Hetzner Server Configuration
HETZNER_SERVER_IP=116.203.234.222
REMOTE_USER=root

# Environment
NODE_ENV=production
COMPOSE_PROJECT_NAME=cosmo-hetzner-prod

# [resto del contenido del archivo...]
```

---

## 🔧 Configuración Paso a Paso

### **Paso 1: Obtener la clave SSH**

```bash
# En tu máquina local, mostrar la clave privada
cat ~/.ssh/id_rsa_hetzner
```

### **Paso 2: Obtener el archivo de entorno**

```bash
# En tu proyecto, mostrar el contenido del archivo de entorno
cat .env.hetzner.production
```

### **Paso 3: Configurar secrets en GitHub**

1. **Ve a tu repositorio en GitHub**
2. **Click en "Settings"** (tab superior)
3. **En el sidebar izquierdo, click "Secrets and variables"**
4. **Click "Actions"**
5. **Click "New repository secret"**

**Para HETZNER_SSH_KEY:**

- Name: `HETZNER_SSH_KEY`
- Secret: Pega todo el contenido de la clave privada SSH

**Para HETZNER_ENV_CONTENT:**

- Name: `HETZNER_ENV_CONTENT`
- Secret: Pega todo el contenido del archivo .env.hetzner.production

---

## 🎯 Environments (Opcional pero Recomendado)

### **Crear Environment "hetzner-production":**

1. **Settings → Environments → New environment**
2. **Nombre:** `hetzner-production`
3. **Configurar reglas de protección:**
   - ✅ Required reviewers (opcional)
   - ✅ Wait timer (opcional, ej: 1 minuto)
   - ✅ Deployment branches: Only main branch

---

## 🚀 Comandos para Verificar

### **Verificar que los secrets están correctos:**

```bash
# En tu local, verificar conexión SSH
ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 "echo 'SSH working!'"

# Verificar que el archivo .env es válido
source .env.hetzner.production && echo "Env file is valid"
```

### **Testear el workflow localmente:**

```bash
# Usar act para probar GitHub Actions localmente (opcional)
npm install -g @github/act
act push --secret-file .secrets  # archivo con secrets locales para testing
```

---

## 🔒 Mejores Prácticas de Seguridad

### **Para la clave SSH:**

- ✅ Usar clave dedicada solo para CI/CD
- ✅ Configurar acceso limitado en el servidor
- ✅ Rotar la clave regularmente

### **Para variables de entorno:**

- ✅ No incluir secrets en los commits
- ✅ Usar diferentes secretos para diferentes environments
- ✅ Revisar regularmente los secrets configurados

### **Configuración del servidor:**

```bash
# En el servidor Hetzner, limitar acceso SSH solo para CI/CD
# Agregar esta clave a ~/.ssh/authorized_keys con restricciones:
command="cd /app && bash",no-pty ssh-rsa AAAAB3N... github-actions@ci

# Configurar fail2ban para proteger SSH
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

---

## 🧪 Testear el Deployment

Una vez configurados los secrets:

### **1. Trigger manual:**

```
GitHub → Actions → "Deploy to Hetzner Production" → Run workflow
```

### **2. Push a main:**

```bash
git add .
git commit -m "test: trigger CI/CD deployment"
git push origin main
```

### **3. Verificar logs:**

```
GitHub → Actions → [último workflow] → Ver logs detallados
```

---

## 🆘 Troubleshooting

### **Error: "Permission denied (publickey)"**

- ✅ Verificar que HETZNER_SSH_KEY contiene la clave privada completa
- ✅ Verificar que la clave pública está en el servidor
- ✅ Verificar formato de la clave (debe ser OpenSSH format)

### **Error: "Could not create directory"**

- ✅ Verificar permisos del usuario root en el servidor
- ✅ Verificar que el directorio /app existe

### **Error: "Environment variables not found"**

- ✅ Verificar que HETZNER_ENV_CONTENT contiene todo el archivo
- ✅ Verificar que no hay caracteres especiales problemáticos

**✅ Una vez configurado, cada push a `main` desplegará automáticamente!**
