import { NestFactory } from "@nestjs/core";
import { AppModule } from "../app.module";
import { SustainabilityResultsService } from "../ai/services/sustainability-results.service";

/**
 * Script específico para debuggear el cálculo del promedio de sostenibilidad
 * Muestra la diferencia entre el método anterior (incorrecto) y el nuevo (correcto)
 */
async function debugAverageCalculation() {
  console.log("🔍 Debuggeando cálculo de promedio de sostenibilidad...\n");

  const app = await NestFactory.createApplicationContext(AppModule);
  const sustainabilityResultsService = app.get(SustainabilityResultsService);

  try {
    // Obtener una muestra de usuarios con múltiples análisis
    const repository = (sustainabilityResultsService as any)
      .sustainabilityResultsRepository;

    // Query para encontrar usuarios con múltiples análisis
    const usersWithMultipleAnalyses = await repository
      .createQueryBuilder("analysis")
      .select("analysis.user_id", "userId")
      .addSelect("COUNT(*)", "analysisCount")
      .groupBy("analysis.user_id")
      .having("COUNT(*) > 1")
      .limit(5)
      .getRawMany();

    console.log(
      `📊 Encontrados ${usersWithMultipleAnalyses.length} usuarios con múltiples análisis:\n`
    );

    for (const user of usersWithMultipleAnalyses) {
      const userId = user.userId;
      console.log(
        `👤 Usuario: ${userId.slice(0, 8)}... (${user.analysisCount} análisis)`
      );

      // Obtener todos los análisis del usuario
      const analyses = await repository.find({
        where: { userId },
        order: { analysisDate: "DESC" },
      });

      // MÉTODO ANTERIOR (INCORRECTO): Suma ponderada por monto
      let totalSustainableAmount = 0;
      let totalAmountAnalyzed = 0;
      const individualScores: number[] = [];

      analyses.forEach((analysis: any) => {
        // Obtener score individual del análisis
        const analysisScore = analysis.overallSustainabilityScore;
        if (analysisScore !== null && analysisScore !== undefined) {
          individualScores.push(Number(analysisScore));
        }

        // Calcular para método anterior
        const analysisTotal = Number(analysis.totalAmountAnalyzed || 0);
        totalAmountAnalyzed += analysisTotal;

        if (
          analysis.activitiesAnalysis &&
          Array.isArray(analysis.activitiesAnalysis)
        ) {
          analysis.activitiesAnalysis.forEach((activity: any) => {
            if (activity.sustainableTotal !== undefined) {
              totalSustainableAmount += Number(activity.sustainableTotal || 0);
            }
          });
        }
      });

      // Calcular promedios
      const oldMethodAverage =
        totalAmountAnalyzed > 0
          ? (totalSustainableAmount / totalAmountAnalyzed) * 100
          : 0;

      const newMethodAverage =
        individualScores.length > 0
          ? individualScores.reduce((sum, score) => sum + score, 0) /
            individualScores.length
          : 0;

      const difference = Math.abs(oldMethodAverage - newMethodAverage);

      console.log(
        `   📈 Scores individuales: [${individualScores.map((s) => s.toFixed(1)).join("%, ")}%]`
      );
      console.log(`   📊 Montos por análisis:`);

      analyses.forEach((analysis: any, index: number) => {
        console.log(
          `       ${index + 1}. €${Number(analysis.totalAmountAnalyzed || 0).toFixed(2)} (${individualScores[index]?.toFixed(1) || "N/A"}%)`
        );
      });

      console.log(`   🔢 Cálculos:`);
      console.log(
        `       💰 Total sostenible: €${totalSustainableAmount.toFixed(2)}`
      );
      console.log(
        `       💰 Total analizado: €${totalAmountAnalyzed.toFixed(2)}`
      );
      console.log(`   📊 Resultados:`);
      console.log(
        `       ❌ Método ANTERIOR (ponderado): ${oldMethodAverage.toFixed(2)}%`
      );
      console.log(
        `       ✅ Método NUEVO (promedio real): ${newMethodAverage.toFixed(2)}%`
      );

      if (difference > 1) {
        console.log(
          `       🔥 DIFERENCIA SIGNIFICATIVA: ${difference.toFixed(2)} puntos porcentuales`
        );
      } else {
        console.log(
          `       ✅ Diferencia mínima: ${difference.toFixed(2)} puntos porcentuales`
        );
      }

      // Obtener estadísticas usando el servicio (método nuevo)
      const stats = await sustainabilityResultsService.getAnalysisStats(userId);
      console.log(
        `   🎯 Servicio devuelve: ${stats.averageSustainabilityScore.toFixed(2)}%`
      );

      console.log(""); // Línea en blanco
    }

    console.log("🎯 EXPLICACIÓN:");
    console.log(
      "• Método ANTERIOR: Suma todos los gastos sostenibles y los divide por todos los gastos totales"
    );
    console.log("  - Problema: Da más peso a análisis con montos más grandes");
    console.log(
      "  - Resultado: Promedio ponderado por monto, no promedio real de porcentajes"
    );
    console.log("");
    console.log(
      "• Método NUEVO: Promedia los porcentajes individuales de cada análisis"
    );
    console.log(
      "  - Correcto: Cada análisis tiene el mismo peso en el promedio"
    );
    console.log(
      "  - Resultado: Promedio real de porcentajes de sostenibilidad"
    );
  } catch (error: any) {
    console.error("❌ Error durante el debug:", error);
  } finally {
    await app.close();
  }
}

// Ejecutar el script
debugAverageCalculation()
  .then(() => {
    console.log("✅ Debug de promedio completado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error ejecutando debug:", error);
    process.exit(1);
  });
