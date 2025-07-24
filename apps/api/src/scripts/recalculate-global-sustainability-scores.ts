import { NestFactory } from "@nestjs/core";
import { AppModule } from "../app.module";
import { ProfileSyncService } from "../ai/services/profile-sync.service";
import { CompanyProfilesService } from "../company-profiles/company-profiles.service";

/**
 * Script para recalcular el promedio global de sostenibilidad
 * para todos los perfiles de empresa existentes
 */
async function recalculateGlobalSustainabilityScores() {
  console.log("🚀 Iniciando recálculo de scores globales de sostenibilidad...");

  const app = await NestFactory.createApplicationContext(AppModule);
  const profileSyncService = app.get(ProfileSyncService);
  const companyProfilesService = app.get(CompanyProfilesService);

  try {
    // Obtener todos los perfiles de empresa (visibles)
    const response = await companyProfilesService.getVisibleProfiles({
      limit: 1000, // Procesar hasta 1000 perfiles
      offset: 0,
    });

    console.log(
      `📊 Encontrados ${response.profiles.length} perfiles para procesar`
    );

    let processed = 0;
    let updated = 0;
    let errors = 0;

    for (const profile of response.profiles) {
      try {
        console.log(
          `🔄 Procesando perfil ${profile.id} (usuario: ${profile.userId})`
        );

        // Sincronizar el perfil para recalcular scores
        const syncResult =
          await profileSyncService.syncProfileWithLatestAnalysis(
            profile.userId
          );

        if (syncResult.success) {
          updated++;
          console.log(
            `✅ Perfil ${profile.id} actualizado: ${syncResult.action}`
          );
        } else {
          console.log(
            `⚠️ Perfil ${profile.id} no se pudo actualizar: ${syncResult.message}`
          );
        }

        processed++;

        // Pequeña pausa para no sobrecargar la base de datos
        await new Promise((resolve) => setTimeout(resolve, 100));
      } catch (error: any) {
        errors++;
        console.error(
          `❌ Error procesando perfil ${profile.id}: ${error.message}`
        );
      }
    }

    console.log("\n📋 Resumen de la migración:");
    console.log(`  • Perfiles procesados: ${processed}`);
    console.log(`  • Perfiles actualizados: ${updated}`);
    console.log(`  • Errores: ${errors}`);

    if (errors === 0) {
      console.log("\n🎉 Migración completada exitosamente!");
    } else {
      console.log("\n⚠️ Migración completada con algunos errores.");
    }
  } catch (error: any) {
    console.error("❌ Error durante la migración:", error);
  } finally {
    await app.close();
  }
}

// Ejecutar el script si se llama directamente
if (require.main === module) {
  recalculateGlobalSustainabilityScores()
    .then(() => {
      console.log("✨ Script terminado");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Error fatal:", error);
      process.exit(1);
    });
}

export { recalculateGlobalSustainabilityScores };
