#!/usr/bin/env node

/**
 * Debug Routing Script
 * Script para diagnosticar problemas de ruteo en producción vs local
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Depuración de Configuración de Routing');
console.log('==========================================\n');

// Verificar variables de entorno críticas
console.log('📋 Variables de Entorno:');
console.log(`NODE_ENV: ${process.env.NODE_ENV || 'no definida'}`);
console.log(`DEPLOYMENT_ENV: ${process.env.DEPLOYMENT_ENV || 'no definida'}`);
console.log(`NEXTAUTH_URL: ${process.env.NEXTAUTH_URL || 'no definida'}`);
console.log(`NEXT_PUBLIC_API_URL: ${process.env.NEXT_PUBLIC_API_URL || 'no definida'}\n`);

// Verificar archivos críticos
const criticalFiles = [
  'apps/web/next.config.js',
  'apps/web/src/app/dashboard/activity/[activityId]/page.tsx',
  'apps/web/src/app/integrations/quickbooks/page.tsx',
  'apps/web/src/app/integrations/sap/page.tsx',
  '.env.hetzner.production',
  'docker-compose.hetzner.yml',
  'docker/web.Dockerfile'
];

console.log('📁 Verificación de Archivos Críticos:');
criticalFiles.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`${exists ? '✅' : '❌'} ${file}`);
});

console.log('\n🚀 Pasos para Desplegar los Cambios:');
console.log('1. Hacer commit de los cambios realizados');
console.log('2. Desplegar usando: make deploy');
console.log('3. Verificar que DEPLOYMENT_ENV=production esté cargado en el contenedor');
console.log('4. Probar navegación a /dashboard/activity/[id] y /integrations/quickbooks');

console.log('\n🔧 Cambios Realizados:');
console.log('• Agregado DEPLOYMENT_ENV=production en .env.hetzner.production');
console.log('• Actualizado next.config.js para usar NODE_ENV como fallback');
console.log('• Agregado DEPLOYMENT_ENV en docker-compose.hetzner.yml');
console.log('• Actualizado web.Dockerfile con DEPLOYMENT_ENV');
console.log('• Agregado configuraciones adicionales en next.config.js para routing');

console.log('\n✅ Scripts completados. Los cambios deberían resolver los problemas de routing en producción.');