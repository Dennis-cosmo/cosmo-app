# 🔄 Workflow de Migraciones - Cosmo

Esta guía detalla el proceso completo para manejar migraciones de base de datos en el proyecto Cosmo, especialmente cuando se trabaja con múltiples branches y se necesita sincronizar cambios.

## 📋 Tabla de Contenidos

1. [Arquitectura de Migraciones](#arquitectura)
2. [Creando Nuevas Migraciones](#creando-migraciones)
3. [Ejecutando Migraciones en Dev](#ejecutando-migraciones)
4. [Resolviendo Problemas Comunes](#problemas-comunes)
5. [Scripts Útiles](#scripts-utiles)
6. [Mejores Prácticas](#mejores-practicas)

---

## 🏗️ Arquitectura de Migraciones {#arquitectura}

### Estructura del Proyecto

```
cosmo-app/
├── packages/database/
│   ├── src/
│   │   ├── migrations/          # 📁 Todas las migraciones
│   │   ├── entities/            # 📁 Entidades de TypeORM
│   │   ├── scripts/
│   │   │   └── migrate.ts       # 🔧 Script personalizado de migración
│   │   └── config/
│   │       └── typeorm.ts       # ⚙️ Configuración de TypeORM
│   └── package.json             # 📦 Scripts de migración
└── apps/api/
    └── src/
        └── app.module.ts        # 🔗 Registro de entidades en TypeORM
```

### Flujo de Migraciones

```
[Rama Nueva] → [Crear Entidad] → [Crear Migración] → [Merge a Dev] → [Ejecutar Migraciones] → [Registrar Entidades] → [Reiniciar API]
```

---

## 🆕 Creando Nuevas Migraciones {#creando-migraciones}

### Paso 1: Crear la Entidad

```bash
# Crear nueva entidad en packages/database/src/entities/
# Ejemplo: mi-nueva-entidad.entity.ts
```

```typescript
// packages/database/src/entities/mi-nueva-entidad.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("mi_nueva_tabla")
export class MiNuevaEntidad {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar" })
  nombre!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
```

### Paso 2: Exportar la Entidad

```typescript
// packages/database/src/entities/index.ts
export * from "./mi-nueva-entidad.entity";
```

### Paso 3: Crear la Migración

```bash
# Desde el directorio raíz del proyecto
cd packages/database

# Crear una nueva migración
npm run migration:create -- src/migrations/CreateMiNuevaEntidad
```

### Paso 4: Escribir la Migración

```typescript
// packages/database/src/migrations/[TIMESTAMP]-CreateMiNuevaEntidad.ts
import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMiNuevaEntidad[TIMESTAMP] implements MigrationInterface {
  name = "CreateMiNuevaEntidad[TIMESTAMP]";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Crear la tabla
    await queryRunner.query(`
      CREATE TABLE "mi_nueva_tabla" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "nombre" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_mi_nueva_tabla_id" PRIMARY KEY ("id")
      )
    `);

    // Crear índices si son necesarios
    await queryRunner.query(`
      CREATE INDEX "IDX_mi_nueva_tabla_nombre" ON "mi_nueva_tabla" ("nombre")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar índices
    await queryRunner.query(`DROP INDEX "IDX_mi_nueva_tabla_nombre"`);

    // Eliminar tabla
    await queryRunner.query(`DROP TABLE "mi_nueva_tabla"`);
  }
}
```

### Paso 5: Commit y Push

```bash
# Hacer commit de los cambios
git add .
git commit -m "feat: add MiNuevaEntidad with migration"
git push origin mi-rama-nueva
```

---

## 🔄 Ejecutando Migraciones en Dev {#ejecutando-migraciones}

### Cuando hagas merge o cambies a la rama dev:

#### **1. Verificar Estado de Migraciones**

```bash
# Ver las últimas migraciones ejecutadas
docker compose exec postgres psql -U postgres -d cosmo_dev -c "SELECT timestamp, name FROM migrations ORDER BY timestamp DESC LIMIT 10;" | cat
```

#### **2. Ejecutar Migraciones Pendientes**

```bash
# Ejecutar desde el contenedor Docker (método recomendado)
docker compose exec api sh -c "cd /app/packages/database && npm run migrate"
```

**Salida esperada:**

```
Conexión a la base de datos inicializada correctamente.
Se ejecutaron 1 migraciones:
- CreateMiNuevaEntidad1234567890
Conexión a la base de datos cerrada correctamente.
```

#### **3. Registrar Nueva Entidad en AppModule**

```typescript
// apps/api/src/app.module.ts

// 3a. Importar la nueva entidad en la parte superior
import { MiNuevaEntidad } from "./mi-modulo/entities/mi-nueva-entidad.entity";

// 3b. Agregar a las 3 configuraciones de entities (buscar "entities: [")
entities: [
  User,
  Expense,
  Report,
  CompanyLead,
  SyncLog,
  TaxonomySector,
  TaxonomyActivity,
  SustainabilityAnalysisResult,
  AiCache,
  CompanyProfile,
  InvestorInteraction,
  MiNuevaEntidad, // 👈 Agregar aquí
],
```

#### **4. Reiniciar el Contenedor de la API**

```bash
docker compose restart api
```

#### **5. Verificar que Todo Funcione**

```bash
# Verificar logs de la API
docker compose logs api --tail 20

# Buscar que las rutas se mapeen correctamente
# Ejemplo: [RouterExplorer] Mapped {/mi-nuevo-endpoint, GET} route

# Probar endpoint (opcional)
curl -X GET http://localhost:4000/mi-nuevo-endpoint -H "Content-Type: application/json"
```

---

## 🚨 Resolviendo Problemas Comunes {#problemas-comunes}

### Error: "No metadata for [Entidad] was found"

**Causa:** La entidad no está registrada en `AppModule`

**Solución:**

1. Verificar que la entidad esté importada en `app.module.ts`
2. Verificar que esté incluida en las **3 configuraciones** de `entities`
3. Reiniciar el contenedor: `docker compose restart api`

### Error: "column [nombre] of relation [tabla] already exists"

**Causa:** La migración ya se ejecutó parcialmente

**Solución:**

```bash
# Marcar manualmente la migración como ejecutada
docker compose exec postgres psql -U postgres -d cosmo_dev -c "INSERT INTO migrations (timestamp, name) VALUES (TIMESTAMP_DE_MIGRACION, 'NOMBRE_DE_MIGRACION') ON CONFLICT DO NOTHING;"

# Ejemplo:
docker compose exec postgres psql -U postgres -d cosmo_dev -c "INSERT INTO migrations (timestamp, name) VALUES (1234567890, 'CreateMiNuevaEntidad1234567890') ON CONFLICT DO NOTHING;"
```

### Error: "SASL: client password must be a string"

**Causa:** Intentar ejecutar migraciones desde fuera del contenedor Docker

**Solución:**

```bash
# ❌ Incorrecto (desde host)
cd packages/database && npm run migrate

# ✅ Correcto (desde contenedor)
docker compose exec api sh -c "cd /app/packages/database && npm run migrate"
```

### Error: "database [nombre] does not exist"

**Causa:** Usar el nombre de base de datos incorrecto

**Solución:**

```bash
# Verificar el nombre correcto de la base de datos
docker compose exec postgres psql -U postgres -c "\l" | cat

# Usar el nombre correcto (generalmente cosmo_dev)
docker compose exec postgres psql -U postgres -d cosmo_dev -c "..."
```

---

## 🛠️ Scripts Útiles {#scripts-utiles}

### Comandos de Migración

```bash
# Ejecutar migraciones
docker compose exec api sh -c "cd /app/packages/database && npm run migrate"

# Crear nueva migración
cd packages/database && npm run migration:create -- src/migrations/NombreMigracion

# Revertir última migración (¡CUIDADO!)
docker compose exec api sh -c "cd /app/packages/database && npm run db:revert"
```

### Comandos de Base de Datos

```bash
# Listar bases de datos
docker compose exec postgres psql -U postgres -c "\l" | cat

# Conectar a la base de datos
docker compose exec postgres psql -U postgres -d cosmo_dev

# Ver migraciones ejecutadas
docker compose exec postgres psql -U postgres -d cosmo_dev -c "SELECT * FROM migrations ORDER BY timestamp DESC;" | cat

# Ver estructura de una tabla
docker compose exec postgres psql -U postgres -d cosmo_dev -c "\d mi_tabla" | cat

# Verificar si una tabla existe
docker compose exec postgres psql -U postgres -d cosmo_dev -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'mi_tabla';" | cat
```

### Comandos de Desarrollo

```bash
# Reiniciar solo la API
docker compose restart api

# Ver logs de la API
docker compose logs api --tail 20 -f

# Ejecutar comando dentro del contenedor
docker compose exec api sh -c "comando"

# Acceder al shell del contenedor
docker compose exec api sh
```

---

## 📝 Mejores Prácticas {#mejores-practicas}

### 1. Nomenclatura de Migraciones

```bash
# ✅ Bueno
CreateUserProfiles1234567890
AddIndexToUserEmails1234567891
UpdateUserRoleEnum1234567892

# ❌ Malo
Migration1234567890
FixStuff1234567891
```

### 2. Estructura de Migraciones

```typescript
// ✅ Bueno - Migración reversible
export class CreateUserProfiles1234567890 implements MigrationInterface {
  name = "CreateUserProfiles1234567890";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Crear tabla
    await queryRunner.query(`CREATE TABLE...`);

    // Crear índices
    await queryRunner.query(`CREATE INDEX...`);

    // Insertar datos por defecto si es necesario
    await queryRunner.query(`INSERT INTO...`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revertir en orden inverso
    await queryRunner.query(`DROP INDEX...`);
    await queryRunner.query(`DROP TABLE...`);
  }
}
```

### 3. Registro de Entidades

```typescript
// ✅ Bueno - Agregar a las 3 configuraciones
// Buscar "entities: [" en app.module.ts y agregar en todas

// ❌ Malo - Solo agregar a una configuración
```

### 4. Workflow de Desarrollo

```bash
# 1. Crear rama nueva
git checkout -b feature/nueva-funcionalidad

# 2. Crear entidad y migración
# [Seguir pasos de creación]

# 3. Probar localmente
docker compose exec api sh -c "cd /app/packages/database && npm run migrate"

# 4. Commit y push
git add . && git commit -m "feat: add nueva funcionalidad"
git push origin feature/nueva-funcionalidad

# 5. Merge a dev
git checkout dev
git pull origin dev
git merge feature/nueva-funcionalidad

# 6. Ejecutar migraciones en dev
docker compose exec api sh -c "cd /app/packages/database && npm run migrate"

# 7. Registrar entidades y reiniciar
# [Seguir pasos de registro]
```

### 5. Verificación Post-Migración

```bash
# Verificar que la migración se ejecutó
docker compose exec postgres psql -U postgres -d cosmo_dev -c "SELECT name FROM migrations WHERE name LIKE '%MiNuevaEntidad%';" | cat

# Verificar que la tabla existe
docker compose exec postgres psql -U postgres -d cosmo_dev -c "SELECT table_name FROM information_schema.tables WHERE table_name = 'mi_nueva_tabla';" | cat

# Verificar que las rutas se mapean
docker compose logs api --tail 20 | grep "Mapped"

# Probar endpoint
curl -X GET http://localhost:4000/mi-endpoint
```

---

## 🔧 Troubleshooting Rápido

### Checklist de Problemas

- [ ] ¿La migración se ejecutó correctamente?
- [ ] ¿La entidad está importada en `app.module.ts`?
- [ ] ¿La entidad está en las 3 configuraciones de `entities`?
- [ ] ¿Se reinició el contenedor de la API?
- [ ] ¿Las rutas se mapean en los logs?
- [ ] ¿El endpoint responde (aunque sea con 401)?

### Comandos de Diagnóstico

```bash
# Estado de la aplicación
docker compose ps

# Logs detallados
docker compose logs api --tail 50

# Verificar configuración de TypeORM
docker compose exec api sh -c "cd /app && node -e \"console.log(require('./dist/app.module').AppModule)\""

# Verificar conexión a la base de datos
docker compose exec postgres psql -U postgres -d cosmo_dev -c "SELECT version();"
```

---

## 📚 Recursos Adicionales

- [TypeORM Migrations](https://typeorm.io/migrations)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Docker Compose Reference](https://docs.docker.com/compose/)

---

**¡Guarda este documento como referencia para futuros desarrollos!** 🚀
