import { config } from "dotenv";
import { Client } from "pg";
import { MOCK_COMPANIES_DATA } from "../constants/mock-companies.data";

// Cargar variables de entorno
config({ path: "../../.env" });

// Generar UUID válido
function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Generar datos de usuarios y organizaciones basados en las empresas
function generateUsersAndOrganizations() {
  const users: any[] = [];
  const organizations: any[] = [];

  MOCK_COMPANIES_DATA.forEach((company, index) => {
    const userId = generateUUID();
    const orgId = generateUUID();

    // Extraer información del contacto para el usuario
    const contactName = company.contactPerson || "Contact Person";
    const [firstName, ...lastNameParts] = contactName.split(" ");
    const lastName = lastNameParts.join(" ") || "User";

    // Generar email basado en el dominio de la empresa
    const domain =
      company.website?.replace(/^https?:\/\//, "").replace(/^www\./, "") ||
      "company.com";
    const email = `contact@${domain}`;

    // Crear usuario
    users.push({
      id: userId,
      email: email,
      firstName: firstName,
      lastName: lastName,
      passwordHash:
        "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KqQKqK", // "password123"
      emailVerified: true,
      isActive: true,
      isAdmin: false,
      status: "active",
      onboardingCompleted: true,
      registrationType: "company",
      createdAt: company.createdAt || new Date(),
      updatedAt: company.updatedAt || new Date(),
    });

    // Crear organización
    organizations.push({
      id: orgId,
      name: `${company.companyName} Organization`,
      type: "company",
      status: "active",
      createdAt: company.createdAt || new Date(),
      updatedAt: company.updatedAt || new Date(),
    });
  });

  return { users, organizations };
}

async function populateAllMockData() {
  console.log("🚀 Iniciando población completa de datos mock...");

  // Generar usuarios y organizaciones basados en las empresas
  const { users, organizations } = generateUsersAndOrganizations();

  console.log(
    `📊 Generados ${users.length} usuarios y ${organizations.length} organizaciones`
  );

  // Crear cliente de PostgreSQL usando la misma lógica que la API
  let client: Client;

  if (process.env.DATABASE_URL) {
    const isAwsRds = process.env.DATABASE_URL.includes("rds.amazonaws.com");

    if (isAwsRds) {
      // Para AWS RDS, parsear la URL y usar parámetros individuales
      console.log("🔗 AWS RDS detectado, usando parámetros individuales");
      const url = new URL(process.env.DATABASE_URL);
      client = new Client({
        host: url.hostname,
        port: parseInt(url.port) || 5432,
        user: url.username,
        password: url.password,
        database: url.pathname.slice(1), // Remover slash inicial
        ssl: { rejectUnauthorized: false },
      });
    } else {
      console.log("🔗 Usando DATABASE_URL directo");
      client = new Client({
        connectionString: process.env.DATABASE_URL,
      });
    }
  } else {
    console.log("🔗 Usando configuración por defecto");
    client = new Client({
      connectionString:
        "postgresql://postgres:postgres123@localhost:5432/cosmo_dev",
    });
  }

  try {
    // Conectar a la base de datos
    await client.connect();
    console.log("✅ Conexión a la base de datos establecida");

    // 1. Poblar usuarios
    console.log("\n📝 Poblando usuarios...");
    for (const user of users) {
      try {
        const existingUser = await client.query(
          "SELECT id FROM users WHERE email = $1",
          [user.email]
        );

        if (existingUser.rows.length > 0) {
          console.log(`⚠️ Usuario ${user.email} ya existe, saltando...`);
          continue;
        }

        await client.query(
          `INSERT INTO users (
            id, email, "firstName", "lastName", "passwordHash", "emailVerified", 
            "isActive", "isAdmin", status, "onboardingCompleted", "registrationType", "createdAt", "updatedAt"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            user.id,
            user.email,
            user.firstName,
            user.lastName,
            user.passwordHash,
            user.emailVerified,
            user.isActive,
            user.isAdmin,
            user.status,
            user.onboardingCompleted,
            user.registrationType,
            user.createdAt,
            user.updatedAt,
          ]
        );
        console.log(`✅ Usuario creado: ${user.email}`);
      } catch (error) {
        console.error(
          `❌ Error al crear usuario ${user.email}:`,
          (error as Error).message
        );
      }
    }

    // 2. Poblar organizaciones
    console.log("\n📝 Poblando organizaciones...");
    for (const org of organizations) {
      try {
        const existingOrg = await client.query(
          "SELECT id FROM organizations WHERE name = $1",
          [org.name]
        );

        if (existingOrg.rows.length > 0) {
          console.log(`⚠️ Organización ${org.name} ya existe, saltando...`);
          continue;
        }

        await client.query(
          `INSERT INTO organizations (
            id, name, type, status, "created_at", "updated_at"
          ) VALUES ($1, $2, $3, $4, $5, $6)`,
          [org.id, org.name, org.type, org.status, org.createdAt, org.updatedAt]
        );
        console.log(`✅ Organización creada: ${org.name}`);
      } catch (error) {
        console.error(
          `❌ Error al crear organización ${org.name}:`,
          (error as Error).message
        );
      }
    }

    // 3. Actualizar usuarios con organization_id
    console.log("\n📝 Actualizando usuarios con organization_id...");
    for (let i = 0; i < users.length; i++) {
      try {
        await client.query(
          `UPDATE users SET "organization_id" = $1 WHERE id = $2`,
          [organizations[i]?.id, users[i].id]
        );
        console.log(
          `✅ Usuario ${users[i].email} actualizado con organización`
        );
      } catch (error) {
        console.error(
          `❌ Error al actualizar usuario ${users[i].email}:`,
          (error as Error).message
        );
      }
    }

    // 4. Poblar empresas usando los datos del archivo de constantes
    console.log("\n📝 Poblando empresas...");
    for (let i = 0; i < MOCK_COMPANIES_DATA.length; i++) {
      const company = MOCK_COMPANIES_DATA[i];

      // Obtener el usuario y organización existentes por email y nombre
      const userResult = await client.query(
        "SELECT id FROM users WHERE email = $1",
        [users[i]?.email]
      );
      const orgResult = await client.query(
        "SELECT id FROM organizations WHERE name = $1",
        [organizations[i]?.name]
      );

      const userId = userResult.rows[0]?.id;
      const organizationId = orgResult.rows[0]?.id;
      const companyId = generateUUID(); // Generar nuevo UUID para la empresa

      try {
        const existingCompany = await client.query(
          'SELECT id FROM company_profiles WHERE "companyName" = $1',
          [company.companyName]
        );

        if (existingCompany.rows.length > 0) {
          console.log(
            `⚠️ Empresa ${company.companyName} ya existe, saltando...`
          );
          continue;
        }

        await client.query(
          `INSERT INTO company_profiles (
            id, "user_id", "organization_id", "companyName", "companyLegalName", "taxId", 
            industry, "companySize", website, country, address, description, "contactEmail", 
            "contactPhone", "contactPerson", "contactPosition", "sustainabilityMaturityLevel",
            "annualRevenue", "totalAssets", ebitda, "sustainableTurnover", "sustainableCapex", 
            "sustainableOpex", "sustainableRevenueRatio", "totalGreenInvestment", "greenFinancingRatio",
            "overallSustainabilityScore", "overall_esg_score", "taxonomyAlignmentPercentage", 
            "carbonFootprint", "energyConsumption", "waterConsumption", "esgRiskScore", 
            "climateRiskScore", "hasEsgReport", "hasCarbonDisclosure", "hasSustainabilityAudit",
            "profile_completion_percentage", "visibilityStatus", "views_count", "inquiries_count",
            "created_at", "updated_at"
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
            $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
            $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43
          )`,
          [
            companyId,
            userId,
            organizationId,
            company.companyName,
            company.companyLegalName,
            company.taxId,
            company.industry,
            company.companySize,
            company.website,
            company.country,
            company.address,
            company.description,
            company.contactEmail,
            company.contactPhone,
            company.contactPerson,
            company.contactPosition,
            company.sustainabilityMaturityLevel,
            company.annualRevenue || 0,
            company.totalAssets || 0,
            company.ebitda || 0,
            company.sustainableTurnover || 0,
            company.sustainableCapex || 0,
            company.sustainableOpex || 0,
            company.sustainableRevenueRatio || 0,
            company.totalGreenInvestment || 0,
            company.greenFinancingRatio || 0,
            company.overallSustainabilityScore || 0,
            company.overallESGScore || 0, // overall_esg_score
            company.taxonomyAlignmentPercentage || 0,
            company.carbonFootprint || 0,
            company.energyConsumption || 0,
            company.waterConsumption || 0,
            company.esgRiskScore || 0,
            company.climateRiskScore || 0,
            company.hasEsgReport || false,
            company.hasCarbonDisclosure || false,
            company.hasSustainabilityAudit || false,
            company.profileCompletionPercentage || 0,
            company.visibilityStatus || "visible",
            company.viewsCount || 0,
            company.inquiriesCount || 0,
            company.createdAt || new Date(),
            company.updatedAt || new Date(),
          ]
        );
        console.log(`✅ Empresa creada: ${company.companyName}`);
      } catch (error) {
        console.error(
          `❌ Error al crear empresa ${company.companyName}:`,
          (error as Error).message
        );
      }
    }

    console.log(
      "\n🎉 Población completa de datos mock finalizada exitosamente"
    );
    console.log(`📊 Resumen:`);
    console.log(`- Usuarios: ${users.length}`);
    console.log(`- Organizaciones: ${organizations.length}`);
    console.log(`- Empresas: ${MOCK_COMPANIES_DATA.length}`);
  } catch (error) {
    console.error("❌ Error al poblar datos mock:", error);
  } finally {
    await client.end();
  }
}

// Ejecutar el script
populateAllMockData().catch(console.error);
