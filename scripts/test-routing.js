#!/usr/bin/env node

/**
 * Script para probar el routing en diferentes entornos
 * Verifica la consistencia entre local y producción
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Routing Configuration');
console.log('================================\n');

// Test 1: Verificar que las APIs key existan
const criticalApiRoutes = [
  'apps/web/src/app/api/auth/[...nextauth]/route.ts',
  'apps/web/src/app/api/analysis-requests/status/route.ts',
  'apps/web/src/app/api/analysis-requests/my-requests/route.ts',
  'apps/web/src/app/api/ghg/dashboard/latest-calculation/route.ts',
];

console.log('📋 Testing Critical API Routes:');
criticalApiRoutes.forEach(route => {
  const exists = fs.existsSync(route);
  console.log(`${exists ? '✅' : '❌'} ${route}`);
  
  if (exists) {
    try {
      const content = fs.readFileSync(route, 'utf8');
      // Verificar que tenga import correcto de api-urls
      const hasCorrectImport = content.includes('api-urls') || content.includes('lib/auth');
      console.log(`   ${hasCorrectImport ? '✅' : '⚠️ '} Uses correct imports`);
    } catch (error) {
      console.log(`   ❌ Error reading file: ${error.message}`);
    }
  }
});

// Test 2: Verificar páginas dinámicas
const dynamicPages = [
  'apps/web/src/app/dashboard/activity/[activityId]/page.tsx',
  'apps/web/src/app/integrations/quickbooks/page.tsx',
  'apps/web/src/app/integrations/sap/page.tsx',
];

console.log('\n📋 Testing Dynamic Pages:');
dynamicPages.forEach(page => {
  const exists = fs.existsSync(page);
  console.log(`${exists ? '✅' : '❌'} ${page}`);
});

// Test 3: Verificar configuración consolidada
const configFiles = [
  'apps/web/src/lib/api-urls.ts',
  'apps/web/src/lib/middleware-config.ts',
  'apps/web/next.config.js',
  '.env.hetzner.production'
];

console.log('\n📋 Testing Configuration Files:');
configFiles.forEach(config => {
  const exists = fs.existsSync(config);
  console.log(`${exists ? '✅' : '❌'} ${config}`);
  
  if (exists && config.endsWith('.env.hetzner.production')) {
    try {
      const content = fs.readFileSync(config, 'utf8');
      const hasDeploymentEnv = content.includes('DEPLOYMENT_ENV=production');
      console.log(`   ${hasDeploymentEnv ? '✅' : '❌'} Has DEPLOYMENT_ENV=production`);
    } catch (error) {
      console.log(`   ❌ Error reading env file: ${error.message}`);
    }
  }
});

// Test 4: Verificar que no existan archivos duplicados
const shouldNotExist = [
  'apps/web/src/app/api/login/route.ts',
  'apps/web/src/app/api/register/route.ts',
];

console.log('\n📋 Testing for Removed Duplicate Files:');
shouldNotExist.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`${exists ? '❌ Still exists' : '✅ Removed'} ${file}`);
});

// Test 5: URL de prueba para diferentes entornos
console.log('\n🌍 Environment-specific URL Tests:');
console.log('Run these tests in different environments:\n');

const testEndpoints = [
  '/api/ghg/dashboard/latest-calculation',
  '/api/analysis-requests/status',
  '/api/analysis-requests/my-requests',
  '/dashboard/activity/0',
  '/integrations/quickbooks',
  '/integrations/sap'
];

console.log('🧪 Test URLs (check these manually in browser/curl):');
testEndpoints.forEach(endpoint => {
  console.log(`- Local: http://localhost:3000${endpoint}`);
  console.log(`- Prod:  https://simplycosmo.com${endpoint}`);
  console.log('');
});

console.log('✅ Routing tests completed. Check results above.');
console.log('💡 Deploy changes with: make deploy');
console.log('🔍 Monitor logs with: make deploy-logs');