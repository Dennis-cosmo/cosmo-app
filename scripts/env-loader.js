#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

/**
 * Carga variables de entorno con prioridad jerárquica para monorepos
 */
class MonorepoEnvLoader {
  constructor() {
    this.loadedFiles = [];
    this.env = process.env.NODE_ENV || "development";
  }

  /**
   * Carga variables con la siguiente prioridad:
   * 1. Variables globales por defecto (.env)
   * 2. Variables globales del ambiente (.env.production)
   * 3. Variables específicas del workspace (apps/web/.env.local)
   * 4. Variables específicas del ambiente (apps/web/.env.production)
   */
  loadEnvironment(workspacePath = process.cwd()) {
    const environments =
      this.env === "development" ? ["local", "development"] : [this.env];

    // Encontrar la raíz del monorepo
    const monorepoRoot = this.findMonorepoRoot(workspacePath);
    console.log(`🏠 Raíz del monorepo: ${monorepoRoot}`);

    // 1. Cargar variables globales por defecto
    this.loadEnvFile(path.join(monorepoRoot, ".env"));

    // 2. Cargar variables globales del ambiente
    if (this.env === "production") {
      // En producción, usar específicamente el archivo de Hetzner
      this.loadEnvFile(path.join(monorepoRoot, ".env.hetzner.production"));
    } else {
      // En desarrollo, usar los archivos estándar
      for (const env of environments) {
        this.loadEnvFile(path.join(monorepoRoot, `.env.${env}`));
      }
    }

    // 3. Determinar si estamos en un workspace específico
    const workspaceDir = this.findWorkspaceDir(workspacePath);
    if (workspaceDir) {
      console.log(`📦 Workspace detectado: ${workspaceDir}`);
      // 4. Cargar variables específicas del workspace
      for (const env of environments) {
        this.loadEnvFile(path.join(workspaceDir, `.env.${env}`));
      }
    }

    // Validar después de cargar todas las variables
    this.validateCriticalVars();
    return this.loadedFiles;
  }

  loadEnvFile(filePath) {
    if (fs.existsSync(filePath)) {
      console.log(`📁 Cargando: ${path.relative(process.cwd(), filePath)}`);
      dotenv.config({ path: filePath });
      this.loadedFiles.push(filePath);
    }
  }

  findMonorepoRoot(currentPath) {
    let searchPath = currentPath;

    // Buscar hacia arriba hasta encontrar la raíz del monorepo
    while (searchPath !== path.dirname(searchPath)) {
      // Verificar si existe package.json con workspaces o turbo.json
      const packageJsonPath = path.join(searchPath, "package.json");
      const turboJsonPath = path.join(searchPath, "turbo.json");

      if (fs.existsSync(packageJsonPath) && fs.existsSync(turboJsonPath)) {
        return searchPath; // Esta es la raíz del monorepo
      }

      searchPath = path.dirname(searchPath);
    }

    // Si no encontramos la raíz, usar el directorio actual
    return currentPath;
  }

  findWorkspaceDir(currentPath) {
    // Verificar si estamos en un workspace específico (apps/web, apps/api)
    const parentPath = path.dirname(currentPath);
    if (path.basename(parentPath) === "apps") {
      return currentPath; // Estamos en apps/web o apps/api
    }

    return null;
  }

  validateCriticalVars() {
    // Variables críticas para web
    const webRequiredVars = [
      "NEXTAUTH_SECRET",
      "NEXTAUTH_URL",
      "NEXT_PUBLIC_API_URL",
    ];

    // Variables críticas para API
    const apiRequiredVars = ["DATABASE_URL", "JWT_SECRET"];

    // Variables de QuickBooks (solo para producción)
    const quickbooksVars = [
      "QUICKBOOKS_CLIENT_ID",
      "QUICKBOOKS_CLIENT_SECRET",
      "QUICKBOOKS_REDIRECT_URI",
    ];

    // Determinar qué variables son críticas según el contexto
    let requiredVars = [];

    if (process.cwd().includes("apps/web")) {
      requiredVars = [...webRequiredVars];
      // Solo requerir QuickBooks en producción REAL (no en Docker builds de desarrollo)
      if (
        this.env === "production" &&
        process.env.DEPLOYMENT_ENV === "production"
      ) {
        requiredVars = [...requiredVars, ...quickbooksVars];
      }
    } else if (process.cwd().includes("apps/api")) {
      requiredVars = apiRequiredVars;
    }

    const missing = requiredVars.filter((varName) => !process.env[varName]);

    if (missing.length > 0) {
      console.error(`❌ Variables de entorno faltantes: ${missing.join(", ")}`);
      console.error(
        `💡 Asegúrate de configurar estas variables en el archivo .env apropiado`
      );

      // En Docker builds de desarrollo, permitir continuar
      // En producción (Docker o no), las variables son críticas
      if (
        this.env === "production" &&
        process.env.DEPLOYMENT_ENV === "production"
      ) {
        console.error("🚨 Build de producción fallido por variables faltantes");
        process.exit(1);
      } else {
        console.warn(
          `⚠️  Continuando en modo ${this.env} con variables faltantes`
        );
      }
    }

    console.log(`✅ Variables de entorno validadas para: ${this.env}`);

    // Mostrar variables importantes cargadas para debugging
    if (this.env === "development") {
      console.log(
        `🔧 NEXT_PUBLIC_API_URL: ${process.env.NEXT_PUBLIC_API_URL || "undefined"}`
      );
      console.log(`🔧 NODE_ENV: ${process.env.NODE_ENV || "undefined"}`);
    }
  }
}

// Función para usar en package.json scripts
const loadEnv = () => {
  const loader = new MonorepoEnvLoader();
  return loader.loadEnvironment();
};

module.exports = { MonorepoEnvLoader, loadEnv };

// Si se ejecuta directamente
if (require.main === module) {
  loadEnv();
}
