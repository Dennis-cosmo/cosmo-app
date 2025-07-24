import { NestFactory } from "@nestjs/core";
import { AppModule } from "../app.module";
import { SustainabilityResultsService } from "../ai/services/sustainability-results.service";
import { CompanyProfilesService } from "../company-profiles/company-profiles.service";

/**
 * Script para verificar que la corrección del cálculo de sostenibilidad funciona correctamente
 */
async function verifySustainabilityFix() {
  console.log("🔍 Verificando corrección del cálculo de sostenibilidad...\n");

  const app = await NestFactory.createApplicationContext(AppModule);
  const sustainabilityResultsService = app.get(SustainabilityResultsService);
  const companyProfilesService = app.get(CompanyProfilesService);

  try {
    // Obtener todos los perfiles con análisis
    const profilesResponse = await companyProfilesService.getVisibleProfiles({
      limit: 100,
      offset: 0,
    });

    console.log(
      `📊 Verificando ${profilesResponse.profiles.length} perfiles:\n`
    );

    let issuesFound = 0;

    for (const profile of profilesResponse.profiles) {
      // Obtener estadísticas del usuario
      const stats = await sustainabilityResultsService.getAnalysisStats(
        profile.userId
      );

      if (stats.totalAnalyses === 0) {
        continue; // Saltar perfiles sin análisis
      }

      // Obtener todos los análisis del usuario para verificar manualmente
      const allAnalyses =
        await sustainabilityResultsService.getAllAnalysesForUser(
          profile.userId,
          100
        );

      // Calcular manualmente el promedio con método ANTERIOR (solo gastos asignados)
      let totalSustainableOldMethod = 0;
      let totalAmountOldMethod = 0;

      // Calcular manualmente el promedio con método CORREGIDO (todos los gastos)
      let totalSustainableCorrected = 0;
      let totalAmountCorrected = 0;

      allAnalyses.forEach((analysis) => {
        const analysisTotal = Number(analysis.totalAmountAnalyzed || 0);
        totalAmountCorrected += analysisTotal;

        if (
          analysis.activitiesAnalysis &&
          Array.isArray(analysis.activitiesAnalysis)
        ) {
          let assignedAmount = 0;
          let sustainableAmount = 0;

          analysis.activitiesAnalysis.forEach((activity: any) => {
            const sustainable = Number(activity.sustainableTotal || 0);
            const nonSustainable = Number(activity.nonSustainableTotal || 0);
            sustainableAmount += sustainable;
            assignedAmount += sustainable + nonSustainable;
          });

          totalSustainableOldMethod += sustainableAmount;
          totalAmountOldMethod += assignedAmount; // MÉTODO ANTERIOR - solo gastos asignados
          totalSustainableCorrected += sustainableAmount;
        }
      });

      // Calcular porcentajes
      const oldMethodPercentage =
        totalAmountOldMethod > 0
          ? (totalSustainableOldMethod / totalAmountOldMethod) * 100
          : 0;

      const correctedPercentage =
        totalAmountCorrected > 0
          ? (totalSustainableCorrected / totalAmountCorrected) * 100
          : 0;

      // Comparar con lo que devuelve el servicio
      const servicePercentage = stats.averageSustainabilityScore;

      console.log(`👤 Usuario: ${profile.userId.slice(0, 8)}...`);
      console.log(`   📊 Análisis: ${stats.totalAnalyses}`);
      console.log(`   💰 Total analizado: €${totalAmountCorrected.toFixed(2)}`);
      console.log(`   💰 Total asignado: €${totalAmountOldMethod.toFixed(2)}`);
      console.log(`   🔧 Método ANTERIOR: ${oldMethodPercentage.toFixed(1)}%`);
      console.log(`   ✅ Método CORREGIDO: ${correctedPercentage.toFixed(1)}%`);
      console.log(`   🔍 Servicio devuelve: ${servicePercentage.toFixed(1)}%`);

      // Verificar si el servicio devuelve el valor correcto
      if (Math.abs(servicePercentage - correctedPercentage) > 0.1) {
        console.log(
          `   ❌ INCONSISTENCIA: El servicio no devuelve el valor corregido!`
        );
        issuesFound++;
      } else {
        console.log(`   ✅ CORRECTO`);
      }

      // Mostrar la diferencia para resaltar el impacto
      if (Math.abs(oldMethodPercentage - correctedPercentage) > 1) {
        const difference = oldMethodPercentage - correctedPercentage;
        console.log(
          `   🔥 IMPACTO: Diferencia de ${difference.toFixed(1)} puntos porcentuales!`
        );
      }

      console.log("");
    }

    console.log("📋 Resumen de verificación:");
    console.log(
      `  • Perfiles verificados: ${profilesResponse.profiles.length}`
    );
    console.log(`  • Problemas encontrados: ${issuesFound}`);

    if (issuesFound === 0) {
      console.log("\n🎉 ✅ Corrección aplicada exitosamente!");
      console.log(
        "El cálculo de sostenibilidad ahora incluye todos los gastos (alineados + no alineados)."
      );
    } else {
      console.log(
        "\n⚠️ Se encontraron algunos problemas. Revisar implementación."
      );
    }
  } catch (error: any) {
    console.error("❌ Error durante la verificación:", error);
  } finally {
    await app.close();
  }
}

// Ejecutar el script
verifySustainabilityFix()
  .then(() => {
    console.log("✅ Verificación completada");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error ejecutando verificación:", error);
    process.exit(1);
  });
