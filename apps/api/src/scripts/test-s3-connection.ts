#!/usr/bin/env node

/**
 * Script para probar la conexión con AWS S3
 * Uso: npm run test:s3 o ts-node src/scripts/test-s3-connection.ts
 */

import { config } from "dotenv";
import * as path from "path";

// Cargar .env desde la raíz del monorepo
config({ path: path.join(__dirname, "../../../../.env") });

const AWS = require("aws-sdk");

async function testS3Connection() {
  console.log("🔍 Probando conexión con AWS S3...\n");

  // Verificar variables de entorno
  const requiredVars = {
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
    AWS_REGION: process.env.AWS_REGION,
    AWS_S3_BUCKET_NAME: process.env.AWS_S3_BUCKET_NAME,
  };

  console.log("📋 Variables de entorno:");
  for (const [key, value] of Object.entries(requiredVars)) {
    if (key === "AWS_SECRET_ACCESS_KEY") {
      console.log(
        `  ${key}: ${value ? "***CONFIGURADA***" : "❌ NO CONFIGURADA"}`
      );
    } else {
      console.log(`  ${key}: ${value || "❌ NO CONFIGURADA"}`);
    }
  }

  if (
    !requiredVars.AWS_ACCESS_KEY_ID ||
    !requiredVars.AWS_SECRET_ACCESS_KEY ||
    !requiredVars.AWS_S3_BUCKET_NAME
  ) {
    console.log(
      "\n❌ Error: Variables de AWS S3 no configuradas correctamente"
    );
    process.exit(1);
  }

  // Configurar cliente S3
  const s3 = new AWS.S3({
    accessKeyId: requiredVars.AWS_ACCESS_KEY_ID,
    secretAccessKey: requiredVars.AWS_SECRET_ACCESS_KEY,
    region: requiredVars.AWS_REGION || "us-east-1",
  });

  console.log("\n🔗 Intentando conectar con S3...");

  try {
    // Test 1: Verificar acceso a S3
    console.log("1️⃣ Verificando acceso a AWS S3...");
    const listResult = await s3.listBuckets().promise();
    console.log(
      `✅ Conexión exitosa. Buckets disponibles: ${listResult.Buckets.length}`
    );

    // Test 2: Verificar acceso al bucket específico
    console.log("\n2️⃣ Verificando acceso al bucket específico...");
    const bucketName = requiredVars.AWS_S3_BUCKET_NAME;

    try {
      await s3.headBucket({ Bucket: bucketName }).promise();
      console.log(`✅ Bucket '${bucketName}' existe y es accesible`);
    } catch (bucketError: any) {
      if (bucketError.statusCode === 404) {
        console.log(`❌ Bucket '${bucketName}' no existe`);
        console.log("💡 Intenta crear el bucket desde la consola de AWS");
        return;
      } else if (bucketError.statusCode === 403) {
        console.log(`❌ Sin permisos para acceder al bucket '${bucketName}'`);
        console.log("💡 Verifica los permisos IAM del usuario");
        return;
      } else {
        throw bucketError;
      }
    }

    // Test 3: Probar subida de archivo de prueba
    console.log("\n3️⃣ Probando subida de archivo de prueba...");
    const testKey = `test/${Date.now()}_test.txt`;
    const testContent = `Test file created at ${new Date().toISOString()}`;

    const uploadParams = {
      Bucket: bucketName,
      Key: testKey,
      Body: testContent,
      ContentType: "text/plain",
      Metadata: {
        testFile: "true",
        createdBy: "cosmo-test-script",
      },
    };

    const uploadResult = await s3.upload(uploadParams).promise();
    console.log(`✅ Archivo de prueba subido: ${uploadResult.Location}`);

    // Test 4: Verificar descarga
    console.log("\n4️⃣ Probando descarga del archivo...");
    const downloadParams = {
      Bucket: bucketName,
      Key: testKey,
    };

    const downloadResult = await s3.getObject(downloadParams).promise();
    console.log(
      `✅ Archivo descargado. Tamaño: ${downloadResult.Body?.toString().length} bytes`
    );

    // Test 5: Generar URL firmada
    console.log("\n5️⃣ Probando generación de URL firmada...");
    const signedUrl = await s3.getSignedUrlPromise("getObject", {
      Bucket: bucketName,
      Key: testKey,
      Expires: 3600, // 1 hora
    });
    console.log(`✅ URL firmada generada: ${signedUrl.substring(0, 100)}...`);

    // Test 6: Limpiar archivo de prueba
    console.log("\n6️⃣ Limpiando archivo de prueba...");
    await s3.deleteObject({ Bucket: bucketName, Key: testKey }).promise();
    console.log("✅ Archivo de prueba eliminado");

    console.log("\n🎉 ¡Todas las pruebas pasaron exitosamente!");
    console.log("\n📝 Configuración recomendada del bucket:");
    console.log("  - Región: us-east-1 (por defecto)");
    console.log("  - Versioning: Habilitado (recomendado)");
    console.log("  - Encriptación: AES-256 (recomendado)");
    console.log("  - Block Public Access: Habilitado (por seguridad)");
  } catch (error: any) {
    console.log("\n❌ Error en las pruebas:");
    console.log(`   Error: ${error.message}`);
    console.log(`   Código: ${error.code || "N/A"}`);

    if (error.code === "InvalidAccessKeyId") {
      console.log("💡 El Access Key ID no es válido");
    } else if (error.code === "SignatureDoesNotMatch") {
      console.log("💡 El Secret Access Key no es válido");
    } else if (error.code === "NoSuchBucket") {
      console.log("💡 El bucket no existe. Créalo en la consola de AWS");
    } else if (error.code === "AccessDenied") {
      console.log("💡 Sin permisos. Verifica las políticas IAM");
    }

    process.exit(1);
  }
}

// Ejecutar la prueba
testS3Connection().catch((error) => {
  console.error("Error ejecutando pruebas:", error);
  process.exit(1);
});
