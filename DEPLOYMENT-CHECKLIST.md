# 🚀 CHECKLIST FINAL DE DEPLOYMENT - PRODUCCIÓN

## ✅ PRE-DEPLOYMENT VALIDATION

### 1. **Ejecutar Validación Automática**
```bash
node scripts/validate-production.js
```
**Estado**: ✅ **PASSED WITH WARNINGS** (Warnings menores sobre logging)

### 2. **Verificar Variables de Entorno Críticas**
- ✅ `NODE_ENV=production`
- ✅ `DEPLOYMENT_ENV=production`
- ✅ `NEXTAUTH_URL=https://simplycosmo.com`
- ✅ `NEXT_PUBLIC_API_URL=https://simplycosmo.com`
- ✅ `SERVER_API_URL=http://api:4000` (en Docker)
- ✅ `JWT_SECRET` configurado
- ✅ `NEXTAUTH_SECRET` configurado

### 3. **Configuración Docker Completa**
- ✅ `docker-compose.hetzner.yml` tiene `SERVER_API_URL=http://api:4000`
- ✅ `docker-compose.hetzner.yml` tiene `DEPLOYMENT_ENV=${DEPLOYMENT_ENV}`
- ✅ Dockerfile tiene variables de build correctas

### 4. **API Routes Actualizadas**
- ✅ `/api/auth/[...nextauth]/route.ts` - Usando `getServerApiUrl()`
- ✅ `/api/analysis-requests/status/route.ts` - Usando `getServerApiUrl()`
- ✅ `/api/analysis-requests/my-requests/route.ts` - Usando `getServerApiUrl()`
- ✅ `/api/ghg/dashboard/latest-calculation/route.ts` - Nuevo proxy route

### 5. **Hooks y Componentes Mejorados**
- ✅ `useGhgCalculations.ts` - Usando `buildRelativeApiUrl()`
- ✅ `use-analysis-requests.ts` - Usando `buildRelativeApiUrl()`
- ✅ Manejo robusto de errores JSON y Content-Type

### 6. **Archivos Eliminados**
- ✅ `apps/web/src/app/api/login/route.ts` - ELIMINADO
- ✅ `apps/web/src/app/api/register/route.ts` - ELIMINADO

### 7. **Nuevos Archivos de Configuración**
- ✅ `apps/web/src/lib/api-urls.ts` - Configuración consolidada
- ✅ `apps/web/src/lib/middleware-config.ts` - Middleware escalable
- ✅ `scripts/validate-production.js` - Script de validación
- ✅ `ROUTING-ARCHITECTURE.md` - Documentación completa

---

## 🚀 DEPLOYMENT STEPS

### **PASO 1: Ejecutar Deployment**
```bash
make deploy
```

### **PASO 2: Monitorear Deployment**
```bash
# En una terminal separada, monitorear logs en tiempo real
make deploy-logs
```

### **PASO 3: Verificar Servicios**
```bash
# Verificar estado de servicios
make deploy-status
```

---

## 🧪 POST-DEPLOYMENT TESTING

### **Testing Crítico - Ejecutar INMEDIATAMENTE después del deploy**

#### 1. **Test GHG Endpoint (Principal problema resuelto)**
```bash
# Debe devolver JSON válido o 404, NO error de parsing
curl -H "Authorization: Bearer $TOKEN" https://simplycosmo.com/api/ghg/dashboard/latest-calculation
```
**Esperado**: JSON válido o `{"success": true, "data": null}` si no hay datos

#### 2. **Test Analysis Requests (Errores 401 resueltos)**
```bash
# Debe devolver 200 con datos o 401 con mensaje claro (no genérico)
curl -H "Authorization: Bearer $TOKEN" https://simplycosmo.com/api/analysis-requests/status
curl -H "Authorization: Bearer $TOKEN" https://simplycosmo.com/api/analysis-requests/my-requests
```
**Esperado**: Status 200 con datos o 401 con mensaje específico

#### 3. **Test Routing de Páginas Dinámicas**
```bash
# Navegación debe funcionar sin problemas
curl -L https://simplycosmo.com/dashboard/activity/0
curl -L https://simplycosmo.com/integrations/quickbooks  
curl -L https://simplycosmo.com/integrations/sap
```
**Esperado**: Status 200 (autenticado) o redirect 302 a login

#### 4. **Test Autenticación NextAuth**
```bash
# NextAuth debe funcionar correctamente
curl -L https://simplycosmo.com/api/auth/session
```
**Esperado**: Respuesta JSON de NextAuth

---

## 🔍 MONITORING POST-DEPLOYMENT

### **Verificaciones Críticas en Producción**

#### **1. Dashboard GHG Section**
- ✅ **Antes**: Error "Unexpected token '<', "<!DOCTYPE "... is not valid JSON"
- 🎯 **Ahora**: Debe mostrar datos GHG o mensaje "No hay cálculos disponibles"

#### **2. Expenses Page**
- ✅ **Antes**: Failed to load resource: 401 () en analysis-requests
- 🎯 **Ahora**: Debe cargar sin errores 401 o mostrar mensajes de error específicos

#### **3. Activity Detail Navigation**
- ✅ **Antes**: Botón "Ver historial de análisis" no funcionaba en prod
- 🎯 **Ahora**: Navegación debe funcionar igual que en localhost

#### **4. Integrations Detail Pages**
- ✅ **Antes**: /integrations/quickbooks y /sap no funcionaban en prod
- 🎯 **Ahora**: Páginas deben cargar correctamente

---

## 🚨 TROUBLESHOOTING

### **Si Hay Problemas Después del Deploy**

#### **1. Verificar Logs**
```bash
make deploy-logs
```

#### **2. Verificar Variables de Entorno en Contenedor**
```bash
# Conectar al contenedor web
docker exec -it cosmo-production-web /bin/sh
echo $NODE_ENV
echo $DEPLOYMENT_ENV  
echo $SERVER_API_URL
echo $NEXT_PUBLIC_API_URL
```

#### **3. Verificar Conectividad Interna**
```bash
# Desde el contenedor web, probar conexión a API
docker exec -it cosmo-production-web /bin/sh
wget -qO- http://api:4000/health || curl http://api:4000/health
```

#### **4. Rollback de Emergencia**
Si hay problemas críticos:
```bash
# Volver a la versión anterior (solo si es necesario)
git checkout HEAD~1
make deploy
```

---

## ✅ SUCCESS CRITERIA

### **El deployment es exitoso cuando:**

1. ✅ **GHG Dashboard**: No aparece error de JSON parsing
2. ✅ **Expenses Page**: No aparecen errores 401 genericos 
3. ✅ **Activity Navigation**: Botón "Ver historial" funciona
4. ✅ **Integrations**: Páginas de QuickBooks y SAP cargan
5. ✅ **General**: No errores en console del navegador
6. ✅ **Logs**: No errores críticos en logs del servidor

### **Logging Esperado en Producción:**
```
🔧 Cargando variables de entorno desde: ../../.env.hetzner.production
🔄 Fetching GHG calculation from: /api/ghg/dashboard/latest-calculation
📡 GHG API Response status: 200
✅ GHG calculation result: {...}
```

---

## 📋 FINAL CHECKLIST

**Antes de marcar como completo, verificar:**

- [ ] `node scripts/validate-production.js` pasa sin errores críticos
- [ ] Deployment ejecutado con `make deploy`  
- [ ] Logs monitoreados durante deployment
- [ ] Tests post-deployment ejecutados
- [ ] No errores de JSON parsing en GHG
- [ ] No errores 401 genéricos en analysis-requests
- [ ] Navegación de routing funciona correctamente
- [ ] Performance general buena (sin degradación)

---

## 🎉 WHEN COMPLETE

**🚀 PRODUCTION READY!** 

Todos los problemas identificados han sido resueltos:
- ✅ Error GHG "Unexpected token '<'..." → **RESUELTO**  
- ✅ Errores 401 en expenses → **RESUELTOS**
- ✅ Routing inconsistencies → **HOMOLOGADO**
- ✅ Arquitectura optimizada → **ESCALABLE**