import { NestFactory } from "@nestjs/core";
import { AppModule } from "../app.module";
import { SustainabilityResultsService } from "../ai/services/sustainability-results.service";
import { CompanyProfilesService } from "../company-profiles/company-profiles.service";

/**
 * Script para debugear por qué el dashboard muestra 100% en lugar del promedio correcto
 */
async function debugDashboardScores() {
  console.log("🔍 Iniciando debug de scores del dashboard...\n");

  const app = await NestFactory.createApplicationContext(AppModule);
  const sustainabilityResultsService = app.get(SustainabilityResultsService);
  const companyProfilesService = app.get(CompanyProfilesService);

  try {
    // Obtener todos los perfiles con análisis
    const profilesResponse = await companyProfilesService.getVisibleProfiles({
      limit: 50,
      offset: 0,
    });

    console.log(
      `📊 Analizando ${profilesResponse.profiles.length} perfiles:\n`
    );

    for (const profile of profilesResponse.profiles) {
      console.log(`👤 Usuario: ${profile.userId.slice(0, 8)}...`);
      console.log(`   📝 Empresa: ${profile.companyName}`);

      // 1. Obtener estadísticas (lo que usa el dashboard para "Score Global")
      const stats = await sustainabilityResultsService.getAnalysisStats(
        profile.userId
      );

      console.log(
        `   📊 Stats (Score Global): ${stats.averageSustainabilityScore?.toFixed(1)}%`
      );

      // 2. Obtener último análisis (lo que usa el dashboard para "Último Análisis")
      const latestAnalysis =
        await sustainabilityResultsService.getLatestAnalysisForUser(
          profile.userId
        );

      if (latestAnalysis) {
        console.log(
          `   📈 Último análisis guardado: ${(latestAnalysis as any).overallSustainabilityScore?.toFixed(1) || "N/A"}%`
        );

        // 3. Calcular manualmente usando método ANTERIOR (frontend)
        if (latestAnalysis.activitiesAnalysis) {
          let totalSustainable = 0;
          let totalAssigned = 0;

          latestAnalysis.activitiesAnalysis.forEach((activity: any) => {
            const sustainable = Number(activity.sustainableTotal || 0);
            const nonSustainable = Number(activity.nonSustainableTotal || 0);
            totalSustainable += sustainable;
            totalAssigned += sustainable + nonSustainable;
          });

          const frontendCalc =
            totalAssigned > 0 ? (totalSustainable / totalAssigned) * 100 : 0;
          console.log(
            `   🔧 Cálculo frontend ANTERIOR: ${frontendCalc.toFixed(1)}% (SOLO gastos asignados)`
          );

          // 4. Calcular usando método CORRECTO
          const totalAmountAnalyzed = Number(
            latestAnalysis.totalAmountAnalyzed || 0
          );
          const correctedCalc =
            totalAmountAnalyzed > 0
              ? (totalSustainable / totalAmountAnalyzed) * 100
              : 0;
          console.log(
            `   ✅ Cálculo CORREGIDO: ${correctedCalc.toFixed(1)}% (TODOS los gastos)`
          );

          // 5. Mostrar diferencia
          const difference = frontendCalc - correctedCalc;
          if (Math.abs(difference) > 1) {
            console.log(
              `   🔥 DIFERENCIA: ${difference.toFixed(1)} puntos porcentuales`
            );
          }

          // 6. Mostrar composición del análisis
          console.log(`   📋 Composición del análisis:`);
          console.log(
            `       💰 Total analizado: €${totalAmountAnalyzed.toFixed(2)}`
          );
          console.log(`       ✅ Total asignado: €${totalAssigned.toFixed(2)}`);
          console.log(
            `       🌱 Total sostenible: €${totalSustainable.toFixed(2)}`
          );
          console.log(
            `       ❌ Total no asignado: €${(totalAmountAnalyzed - totalAssigned).toFixed(2)}`
          );
          console.log(
            `       📊 Actividades: ${latestAnalysis.activitiesAnalysis.length}`
          );

          // 7. Mostrar scores por actividad
          console.log(`   🏢 Scores por actividad:`);
          latestAnalysis.activitiesAnalysis.forEach(
            (activity: any, index: number) => {
              const activityTotal =
                Number(activity.sustainableTotal || 0) +
                Number(activity.nonSustainableTotal || 0);
              const activityPercentage =
                activityTotal > 0
                  ? (Number(activity.sustainableTotal || 0) / activityTotal) *
                    100
                  : 0;
              console.log(
                `       ${index + 1}. ${activity.activityName?.substring(0, 30)}...: ${activityPercentage.toFixed(1)}%`
              );
            }
          );
        }
      } else {
        console.log(`   📭 No hay análisis disponibles`);
      }

      console.log(""); // Línea en blanco entre usuarios
    }

    console.log("🎯 CONCLUSIÓN:");
    console.log(
      "Si ves valores de 100% en el dashboard pero actividades individuales con 0% o 2.7%,"
    );
    console.log(
      "significa que el frontend estaba usando el cálculo ANTERIOR (solo gastos asignados)."
    );
    console.log(
      "Con la corrección aplicada, ahora debería usar el valor CORREGIDO del backend."
    );
  } catch (error: any) {
    console.error("❌ Error durante el debug:", error);
  } finally {
    await app.close();
  }
}

// Ejecutar el script
debugDashboardScores()
  .then(() => {
    console.log("✅ Debug completado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error ejecutando debug:", error);
    process.exit(1);
  });
