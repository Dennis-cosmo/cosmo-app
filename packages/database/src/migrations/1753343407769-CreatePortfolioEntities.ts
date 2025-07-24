import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePortfolioEntities1753343407769 implements MigrationInterface {
    name = 'CreatePortfolioEntities1753343407769'

    public async up(queryRunner: QueryRunner): Promise<void> {
        console.log("🔍 Verificando y completando estructura del Portfolio Builder...");

        // Verificar si las tablas existen
        const portfoliosTableExists = await queryRunner.hasTable("portfolios");
        const portfolioCompaniesTableExists = await queryRunner.hasTable("portfolio_companies");
        const portfolioKpisTableExists = await queryRunner.hasTable("portfolio_kpis");

        console.log(`📊 Tabla portfolios: ${portfoliosTableExists ? '✅ Existe' : '❌ Faltante'}`);
        console.log(`📊 Tabla portfolio_companies: ${portfolioCompaniesTableExists ? '✅ Existe' : '❌ Faltante'}`);
        console.log(`📊 Tabla portfolio_kpis: ${portfolioKpisTableExists ? '✅ Existe' : '❌ Faltante'}`);

        // Solo agregar el campo globalAverageSustainabilityScore si no existe
        const globalScoreColumnExists = await queryRunner.query(`
            SELECT EXISTS (
                SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'company_profiles' 
                AND column_name = 'globalAverageSustainabilityScore'
            )
        `);

        if (!globalScoreColumnExists[0].exists) {
            console.log("➕ Agregando campo globalAverageSustainabilityScore...");
            await queryRunner.query(`ALTER TABLE "company_profiles" ADD "globalAverageSustainabilityScore" numeric(5,2)`);
            await queryRunner.query(`COMMENT ON COLUMN "company_profiles"."globalAverageSustainabilityScore" IS 'Promedio global de sostenibilidad de todos los análisis'`);
        } else {
            console.log("✅ Campo globalAverageSustainabilityScore ya existe");
        }

        // Verificar y crear índices solo si no existen
        if (portfoliosTableExists) {
            const portfolioIndexes = await queryRunner.query(`
                SELECT indexname FROM pg_indexes 
                WHERE tablename = 'portfolios'
            `);
            const indexNames = portfolioIndexes.map((idx: any) => idx.indexname);
            
            if (!indexNames.includes('idx_57fba72db5ac40768b40f0ecfa')) {
                console.log("📈 Creando índice IDX_57fba72db5ac40768b40f0ecfa...");
                await queryRunner.query(`CREATE INDEX "IDX_57fba72db5ac40768b40f0ecfa" ON "portfolios" ("user_id")`);
            }
        }

        if (portfolioCompaniesTableExists) {
            const portfolioCompaniesIndexes = await queryRunner.query(`
                SELECT indexname FROM pg_indexes 
                WHERE tablename = 'portfolio_companies'
            `);
            const indexNames = portfolioCompaniesIndexes.map((idx: any) => idx.indexname);
            
            if (!indexNames.includes('idx_51073c833a502905beedfaae72')) {
                console.log("📈 Creando índice IDX_51073c833a502905beedfaae72...");
                await queryRunner.query(`CREATE INDEX "IDX_51073c833a502905beedfaae72" ON "portfolio_companies" ("portfolio_id")`);
            }
            
            if (!indexNames.includes('idx_e730265c09b97ef99844a5db4c')) {
                console.log("📈 Creando índice IDX_e730265c09b97ef99844a5db4c...");
                await queryRunner.query(`CREATE INDEX "IDX_e730265c09b97ef99844a5db4c" ON "portfolio_companies" ("company_profile_id")`);
            }
        }

        if (portfolioKpisTableExists) {
            const portfolioKpisIndexes = await queryRunner.query(`
                SELECT indexname FROM pg_indexes 
                WHERE tablename = 'portfolio_kpis'
            `);
            const indexNames = portfolioKpisIndexes.map((idx: any) => idx.indexname);
            
            if (!indexNames.includes('idx_7fe44c7381f3965dce8b4f5168')) {
                console.log("📈 Creando índice IDX_7fe44c7381f3965dce8b4f5168...");
                await queryRunner.query(`CREATE INDEX "IDX_7fe44c7381f3965dce8b4f5168" ON "portfolio_kpis" ("portfolio_id")`);
            }
            
            // Verificar si la columna kpiType existe antes de crear el índice
            const kpiTypeColumnExists = await queryRunner.query(`
                SELECT EXISTS (
                    SELECT 1 FROM information_schema.columns 
                    WHERE table_name = 'portfolio_kpis' 
                    AND column_name = 'kpiType'
                )
            `);
            
            if (kpiTypeColumnExists[0].exists && !indexNames.includes('idx_906871eac71e66d91208e175eb')) {
                console.log("📈 Creando índice IDX_906871eac71e66d91208e175eb...");
                await queryRunner.query(`CREATE INDEX "IDX_906871eac71e66d91208e175eb" ON "portfolio_kpis" ("kpiType")`);
            }
        }

        // Verificar y crear índices de usuarios solo si no existen
        const userIndexes = await queryRunner.query(`
            SELECT indexname FROM pg_indexes 
            WHERE tablename = 'users'
        `);
        const userIndexNames = userIndexes.map((idx: any) => idx.indexname);
        
        if (!userIndexNames.includes('idx_97672ac88f789774dd47f7c8be')) {
            console.log("📈 Creando índice IDX_97672ac88f789774dd47f7c8be...");
            await queryRunner.query(`CREATE INDEX "IDX_97672ac88f789774dd47f7c8be" ON "users" ("email")`);
        }
        
        if (!userIndexNames.includes('idx_21a659804ed7bf61eb91688dea')) {
            console.log("📈 Creando índice IDX_21a659804ed7bf61eb91688dea...");
            await queryRunner.query(`CREATE INDEX "IDX_21a659804ed7bf61eb91688dea" ON "users" ("organization_id")`);
        }

        // Verificar y crear foreign keys solo si no existen
        if (portfoliosTableExists) {
            const portfolioForeignKeys = await queryRunner.query(`
                SELECT conname FROM pg_constraint 
                WHERE conrelid = 'portfolios'::regclass AND contype = 'f'
            `);
            const fkNames = portfolioForeignKeys.map((fk: any) => fk.conname);
            
            if (!fkNames.includes('FK_57fba72db5ac40768b40f0ecfa1')) {
                console.log("🔗 Creando foreign key FK_57fba72db5ac40768b40f0ecfa1...");
                await queryRunner.query(`ALTER TABLE "portfolios" ADD CONSTRAINT "FK_57fba72db5ac40768b40f0ecfa1" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
            }
        }

        if (portfolioCompaniesTableExists) {
            const portfolioCompaniesForeignKeys = await queryRunner.query(`
                SELECT conname FROM pg_constraint 
                WHERE conrelid = 'portfolio_companies'::regclass AND contype = 'f'
            `);
            const fkNames = portfolioCompaniesForeignKeys.map((fk: any) => fk.conname);
            
            if (!fkNames.includes('FK_51073c833a502905beedfaae72d')) {
                console.log("🔗 Creando foreign key FK_51073c833a502905beedfaae72d...");
                await queryRunner.query(`ALTER TABLE "portfolio_companies" ADD CONSTRAINT "FK_51073c833a502905beedfaae72d" FOREIGN KEY ("portfolio_id") REFERENCES "portfolios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
            }
            
            if (!fkNames.includes('FK_e730265c09b97ef99844a5db4c6')) {
                console.log("🔗 Creando foreign key FK_e730265c09b97ef99844a5db4c6...");
                await queryRunner.query(`ALTER TABLE "portfolio_companies" ADD CONSTRAINT "FK_e730265c09b97ef99844a5db4c6" FOREIGN KEY ("company_profile_id") REFERENCES "company_profiles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
            }
        }

        if (portfolioKpisTableExists) {
            const portfolioKpisForeignKeys = await queryRunner.query(`
                SELECT conname FROM pg_constraint 
                WHERE conrelid = 'portfolio_kpis'::regclass AND contype = 'f'
            `);
            const fkNames = portfolioKpisForeignKeys.map((fk: any) => fk.conname);
            
            if (!fkNames.includes('FK_7fe44c7381f3965dce8b4f5168d')) {
                console.log("🔗 Creando foreign key FK_7fe44c7381f3965dce8b4f5168d...");
                await queryRunner.query(`ALTER TABLE "portfolio_kpis" ADD CONSTRAINT "FK_7fe44c7381f3965dce8b4f5168d" FOREIGN KEY ("portfolio_id") REFERENCES "portfolios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
            }
        }

        console.log("✅ Estructura del Portfolio Builder completada exitosamente");
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Esta migración es segura, no hay nada que revertir que pueda causar problemas
        console.log("🔄 Reversión: No hay cambios que revertir de forma segura");
    }
}
