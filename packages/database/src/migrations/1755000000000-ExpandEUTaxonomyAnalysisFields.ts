import { MigrationInterface, QueryRunner } from "typeorm";

export class ExpandEUTaxonomyAnalysisFields1755000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Esta migración expande los campos de análisis de sostenibilidad para soporte completo de EU Taxonomy
    // Como activitiesAnalysis es JSONB, no necesitamos cambiar la estructura de la tabla,
    // pero actualizamos registros existentes para incluir los nuevos campos requeridos
    
    await queryRunner.query(`
      -- Actualizar registros existentes de sustainability_analysis_results
      -- para incluir los nuevos campos de EU Taxonomy en activitiesAnalysis
      UPDATE sustainability_analysis_results
      SET activities_analysis = (
        SELECT jsonb_agg(
          CASE 
            WHEN jsonb_typeof(activity) = 'object' THEN 
              activity ||
              jsonb_build_object(
                'taxonomyAligned', jsonb_build_object(
                  'opex', COALESCE((activity->>'opex')::numeric, 0),
                  'capex', COALESCE((activity->>'capex')::numeric, 0), 
                  'turnover', COALESCE((activity->>'turnover')::numeric, 0),
                  'enablingActivities', 0,
                  'transitionalActivities', 0,
                  'substantialContribution', COALESCE((activity->>'sustainableTotal')::numeric, 0)
                ),
                'taxonomyEligible', jsonb_build_object(
                  'opex', 0,
                  'capex', 0,
                  'turnover', 0,
                  'substantialContribution', 0
                ),
                'nonEligible', jsonb_build_object(
                  'opex', COALESCE((activity->>'nonSustainableTotal')::numeric, 0),
                  'capex', 0,
                  'turnover', 0
                ),
                'activityType', 'standard',
                'dnshCompliance', jsonb_build_object(
                  'climateChangeMitigation', COALESCE((activity->'dnshIndicators'->>'climateChangeMitigation')::numeric, 0),
                  'climateChangeAdaptation', COALESCE((activity->'dnshIndicators'->>'climateChangeAdaptation')::numeric, 0),
                  'circularEconomy', COALESCE((activity->'dnshIndicators'->>'circularEconomy')::numeric, 0),
                  'water', COALESCE((activity->'dnshIndicators'->>'water')::numeric, 0),
                  'pollution', COALESCE((activity->'dnshIndicators'->>'pollution')::numeric, 0),
                  'biodiversity', COALESCE((activity->'dnshIndicators'->>'biodiversity')::numeric, 0)
                )
              )
            ELSE activity
          END
        )
        FROM jsonb_array_elements(activities_analysis) AS activity
      )
      WHERE activities_analysis IS NOT NULL 
      AND jsonb_array_length(activities_analysis) > 0;
    `);

    // Añadir comentario a la tabla para documentar los nuevos campos
    await queryRunner.query(`
      COMMENT ON COLUMN sustainability_analysis_results.activities_analysis IS 
      'JSONB array containing ActivityAnalysisResult objects with complete EU Taxonomy fields:
      - taxonomyAligned: {opex, capex, turnover, enablingActivities, transitionalActivities, substantialContribution}
      - taxonomyEligible: {opex, capex, turnover, substantialContribution} 
      - nonEligible: {opex, capex, turnover}
      - activityType: enabling|transitional|standard
      - dnshCompliance: {climateChangeMitigation, climateChangeAdaptation, circularEconomy, water, pollution, biodiversity} as percentages
      Updated in migration 1755000000000 to support complete EU Taxonomy classification';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revertir cambios - quitar los nuevos campos de EU Taxonomy de los registros existentes
    await queryRunner.query(`
      UPDATE sustainability_analysis_results
      SET activities_analysis = (
        SELECT jsonb_agg(
          CASE 
            WHEN jsonb_typeof(activity) = 'object' THEN 
              activity - 'taxonomyAligned' - 'taxonomyEligible' - 'nonEligible' - 'activityType' - 'dnshCompliance'
            ELSE activity
          END
        )
        FROM jsonb_array_elements(activities_analysis) AS activity
      )
      WHERE activities_analysis IS NOT NULL 
      AND jsonb_array_length(activities_analysis) > 0;
    `);

    // Remover comentario
    await queryRunner.query(`
      COMMENT ON COLUMN sustainability_analysis_results.activities_analysis IS NULL;
    `);
  }
}