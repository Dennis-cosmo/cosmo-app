#!/usr/bin/env node

/**
 * Validación completa antes del deployment a producción
 * Verifica que todo esté configurado correctamente
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 VALIDACIÓN PRE-DEPLOYMENT - PRODUCCIÓN');
console.log('==========================================\n');

let hasErrors = false;
let hasWarnings = false;

function logError(message) {
  console.log(`❌ ERROR: ${message}`);
  hasErrors = true;
}

function logWarning(message) {
  console.log(`⚠️  WARNING: ${message}`);
  hasWarnings = true;
}

function logSuccess(message) {
  console.log(`✅ ${message}`);
}

// Test 1: Variables de entorno críticas
console.log('📋 Testing Environment Variables:');
try {
  const envContent = fs.readFileSync('.env.hetzner.production', 'utf8');
  
  const requiredVars = [
    'NODE_ENV=production',
    'DEPLOYMENT_ENV=production',
    'NEXTAUTH_URL=https://simplycosmo.com',
    'NEXT_PUBLIC_API_URL=https://simplycosmo.com',
    'JWT_SECRET=',
    'NEXTAUTH_SECRET=',
    'DATABASE_URL=',
    'REDIS_URL='
  ];

  requiredVars.forEach(varPattern => {
    const [varName] = varPattern.split('=');
    if (envContent.includes(varPattern) || (envContent.includes(`${varName}=`) && varPattern.endsWith('='))) {
      logSuccess(`${varName} configured`);
    } else {
      logError(`Missing or incorrect: ${varName}`);
    }
  });
} catch (error) {
  logError('Cannot read .env.hetzner.production file');
}

// Test 2: Docker configuration
console.log('\n📋 Testing Docker Configuration:');
try {
  const dockerContent = fs.readFileSync('docker-compose.hetzner.yml', 'utf8');
  
  const requiredDockerVars = [
    'SERVER_API_URL=http://api:4000',
    'DEPLOYMENT_ENV=${DEPLOYMENT_ENV}',
    'NODE_ENV=${NODE_ENV}'
  ];

  requiredDockerVars.forEach(varPattern => {
    if (dockerContent.includes(varPattern)) {
      logSuccess(`Docker: ${varPattern}`);
    } else {
      logError(`Docker missing: ${varPattern}`);
    }
  });
} catch (error) {
  logError('Cannot read docker-compose.hetzner.yml');
}

// Test 3: API Routes validation
console.log('\n📋 Testing API Routes:');
const apiRoutes = [
  'apps/web/src/app/api/auth/[...nextauth]/route.ts',
  'apps/web/src/app/api/analysis-requests/status/route.ts',
  'apps/web/src/app/api/analysis-requests/my-requests/route.ts',
  'apps/web/src/app/api/ghg/dashboard/latest-calculation/route.ts'
];

apiRoutes.forEach(route => {
  if (fs.existsSync(route)) {
    try {
      const content = fs.readFileSync(route, 'utf8');
      
      // Check for new import system
      if (content.includes('api-urls') || content.includes('getServerApiUrl')) {
        logSuccess(`${route} - Using new import system`);
      } else if (content.includes('api-config')) {
        logWarning(`${route} - Using deprecated import system`);
      } else {
        logError(`${route} - Not using centralized API configuration`);
      }
      
      // Check for proper error handling
      if (content.includes('console.log') && content.includes('response.status')) {
        logSuccess(`${route} - Has proper logging`);
      } else {
        logWarning(`${route} - Missing proper logging`);
      }
      
    } catch (error) {
      logError(`Cannot read ${route}`);
    }
  } else {
    logError(`Missing API route: ${route}`);
  }
});

// Test 4: Next.js configuration
console.log('\n📋 Testing Next.js Configuration:');
try {
  const nextConfigContent = fs.readFileSync('apps/web/next.config.js', 'utf8');
  
  const requiredConfigs = [
    'DEPLOYMENT_ENV === "production"',
    'output:',
    'standalone',
    'rewrites()',
    'generateEtags: false'
  ];

  requiredConfigs.forEach(config => {
    if (nextConfigContent.includes(config)) {
      logSuccess(`Next.js: ${config}`);
    } else {
      logError(`Next.js missing: ${config}`);
    }
  });
} catch (error) {
  logError('Cannot read next.config.js');
}

// Test 5: Verificar que archivos duplicados fueron eliminados
console.log('\n📋 Testing Removed Duplicates:');
const shouldNotExist = [
  'apps/web/src/app/api/login/route.ts',
  'apps/web/src/app/api/register/route.ts'
];

shouldNotExist.forEach(file => {
  if (fs.existsSync(file)) {
    logError(`Duplicate file still exists: ${file}`);
  } else {
    logSuccess(`Duplicate removed: ${file}`);
  }
});

// Test 6: Nuevos archivos de configuración
console.log('\n📋 Testing New Configuration Files:');
const newFiles = [
  'apps/web/src/lib/api-urls.ts',
  'apps/web/src/lib/middleware-config.ts',
  'ROUTING-ARCHITECTURE.md'
];

newFiles.forEach(file => {
  if (fs.existsSync(file)) {
    logSuccess(`New file present: ${file}`);
  } else {
    logError(`Missing new file: ${file}`);
  }
});

// Test 7: Verificar hooks mejorados
console.log('\n📋 Testing Improved Hooks:');
const hooks = [
  'apps/web/src/hooks/useGhgCalculations.ts',
  'apps/web/src/hooks/use-analysis-requests.ts'
];

hooks.forEach(hook => {
  if (fs.existsSync(hook)) {
    try {
      const content = fs.readFileSync(hook, 'utf8');
      if (content.includes('buildRelativeApiUrl')) {
        logSuccess(`${hook} - Using new API system`);
      } else {
        logError(`${hook} - Not updated to new API system`);
      }
    } catch (error) {
      logError(`Cannot read ${hook}`);
    }
  } else {
    logError(`Missing hook: ${hook}`);
  }
});

// Resultados finales
console.log('\n' + '='.repeat(50));
console.log('📊 VALIDATION RESULTS:');
console.log('='.repeat(50));

if (hasErrors) {
  console.log('❌ VALIDATION FAILED - Fix errors before deployment');
  console.log('🚫 DO NOT DEPLOY TO PRODUCTION');
  process.exit(1);
} else if (hasWarnings) {
  console.log('⚠️  VALIDATION PASSED WITH WARNINGS');
  console.log('💡 Consider fixing warnings for optimal performance');
  console.log('✅ READY FOR DEPLOYMENT (with caution)');
} else {
  console.log('🎉 VALIDATION PASSED COMPLETELY');
  console.log('🚀 READY FOR PRODUCTION DEPLOYMENT');
}

console.log('\n📋 Next Steps:');
console.log('1. Run: make deploy');
console.log('2. Monitor: make deploy-logs');
console.log('3. Test critical endpoints after deployment');
console.log('4. Verify no 401 or JSON parsing errors');