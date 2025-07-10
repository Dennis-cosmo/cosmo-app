# Feature: Visibilidad de Perfiles de Empresa para Inversionistas

## Descripción General

Este feature permite a las empresas compartir su información de sostenibilidad con inversionistas y bancos registrados en la plataforma. Después de completar análisis de sostenibilidad, las empresas pueden optar por hacer visible su perfil, creando un marketplace de oportunidades de inversión sostenible.

## Arquitectura

### Backend (NestJS)

#### Entidades de Base de Datos

1. **CompanyProfile** (`company_profiles`)

   - Información básica de la empresa
   - Datos de contacto
   - Métricas de sostenibilidad
   - Estado de visibilidad
   - Información de inversión

2. **InvestorInteraction** (`investor_interactions`)
   - Interacciones entre inversionistas y empresas
   - Seguimiento de vistas y consultas
   - Sistema de mensajería

#### Servicios

1. **CompanyProfilesService**

   - CRUD de perfiles de empresa
   - Gestión de visibilidad
   - Cálculo de métricas
   - Filtros y búsquedas

2. **InvestorInteractionsService**
   - Gestión de interacciones
   - Tracking de actividad
   - Sistema de consultas

#### API Endpoints

```
POST   /company-profiles                    # Crear perfil
GET    /company-profiles/my-profile         # Obtener mi perfil
PUT    /company-profiles/my-profile         # Actualizar mi perfil
POST   /company-profiles/request-visibility # Solicitar visibilidad
POST   /company-profiles/hide               # Ocultar perfil
GET    /company-profiles/visible            # Listar empresas visibles
GET    /company-profiles/:id                # Ver perfil específico
POST   /company-profiles/:id/view           # Registrar vista
POST   /company-profiles/:id/inquiry        # Registrar consulta
```

### Frontend (Next.js/React)

#### Componentes

1. **CompanyProfileVisibilityButton**

   - Botón dinámico según estado del perfil
   - Modal de confirmación para solicitar visibilidad
   - Gestión de estados (privado, pendiente, visible)

2. **CompanyProfilesGrid**
   - Grid de empresas disponibles para inversionistas
   - Sistema de filtros
   - Modal de detalles de empresa
   - Tracking de interacciones

## Flujo de Usuario

### Para Empresas

1. **Prerrequisitos**

   - Haber completado al menos un análisis de sostenibilidad
   - Tener perfil completo al 70% mínimo

2. **Proceso de Visibilidad**

   - Aparece botón "Compartir con Inversionistas" en dashboard
   - Empresa completa/actualiza información del perfil
   - Solicita visibilidad con mensaje opcional
   - Estado cambia a "Pendiente de Aprobación"
   - Una vez aprobado, perfil es visible a inversionistas

3. **Estados del Perfil**
   - **Privado**: No visible, puede solicitar visibilidad
   - **Pendiente**: Solicitud enviada, esperando aprobación
   - **Visible**: Público para inversionistas
   - **Oculto**: Puede volver a estado privado en cualquier momento

### Para Inversionistas/Bancos

1. **Dashboard Especializado**

   - Vista de empresas disponibles con datos reales
   - Filtros por industria, país, puntuación sostenibilidad
   - Métricas ESG en tiempo real

2. **Interacciones**
   - Ver perfil detallado de empresa
   - Enviar consultas de inversión
   - Seguir empresas de interés
   - Tracking automático de actividad

## Integración con Análisis de Sostenibilidad

### Actualización Automática de Métricas

Cuando se guarda un nuevo análisis de sostenibilidad, el sistema automáticamente:

1. **Calcula Métricas**

   - Puntuación general de sostenibilidad
   - Porcentaje de alineación con taxonomía EU
   - Estimaciones de huella de carbono
   - Consumo energético y de agua

2. **Actualiza Perfil**
   - Última fecha de análisis
   - Número total de análisis completados
   - Actividades y sectores EU Taxonomy
   - KPIs ambientales

### Algoritmo de Puntuación

```typescript
// Puntuación general de sostenibilidad
const overallScore = (sustainableAmount / totalAmount) * 100;

// Alineación taxonomía EU
const taxonomyAlignment = averageOf(activitySustainabilityPercentages);

// Estimaciones KPIs (se pueden mejorar con datos reales)
const carbonFootprint = Math.max(1000 - score * 10, 100);
const energyConsumption = Math.max(500 - score * 5, 50);
const waterConsumption = Math.max(200 - score * 2, 20);
```

## Datos de Prueba

### Empresas Mock (Solo para Desarrollo)

El sistema incluye datos mock para pruebas, pero en producción utiliza datos reales de empresas que han compartido sus perfiles.

### Métricas Reales

- **Puntuación de Sostenibilidad**: Calculada desde análisis reales
- **Alineación Taxonomía EU**: Basada en actividades económicas
- **Sectores y Actividades**: Extraídos de análisis de gastos
- **KPIs Ambientales**: Estimaciones basadas en puntuación

## Base de Datos

### Migración

```sql
-- Enums
CREATE TYPE "profile_visibility_status" AS ENUM('private', 'visible', 'pending_approval');
CREATE TYPE "sustainability_maturity_level" AS ENUM('beginner', 'developing', 'intermediate', 'advanced', 'leader');

-- Tabla principal
CREATE TABLE "company_profiles" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "visibilityStatus" profile_visibility_status DEFAULT 'private',
  "companyName" varchar NOT NULL,
  -- ... más campos
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

-- Índices para optimización
CREATE INDEX "IDX_company_profiles_visibility_status" ON "company_profiles" ("visibilityStatus");
CREATE INDEX "IDX_company_profiles_latest_analysis_date" ON "company_profiles" ("latest_analysis_date");
```

## Seguridad y Privacidad

### Control de Acceso

- Solo empresas pueden crear/editar su propio perfil
- Solo inversionistas/bancos pueden ver perfiles visibles
- Tracking de todas las interacciones
- Empresas pueden ocultar su perfil en cualquier momento

### Validaciones

- Perfil debe estar 70% completo para solicitar visibilidad
- Debe tener al menos un análisis de sostenibilidad
- Verificación de pertenencia del perfil al usuario

## Futuras Mejoras

1. **Sistema de Aprobación**

   - Panel de administración para aprobar solicitudes
   - Criterios automáticos de aprobación

2. **Comunicación Directa**

   - Sistema de mensajería interna
   - Notificaciones por email

3. **Analytics Avanzados**

   - Dashboard de analytics para empresas
   - Métricas de engagement del perfil

4. **Matching Inteligente**

   - Algoritmo de recomendación
   - Compatibilidad empresa-inversionista

5. **Certificaciones**
   - Integración con certificados ESG
   - Validación de terceros

## Consideraciones Técnicas

### Performance

- Índices en campos de búsqueda frecuente
- Caching de consultas complejas
- Paginación en listados

### Escalabilidad

- Separación de servicios por responsabilidad
- APIs RESTful bien definidas
- Estructura modular para futuras extensiones

### Monitoreo

- Logs de todas las interacciones
- Métricas de uso del feature
- Tracking de errores y performance

---

## Instalación y Configuración

1. **Backend**

   ```bash
   # Las tablas se crean automáticamente al ejecutar el backend
   cd apps/api
   npm run start:dev
   ```

2. **Frontend**

   ```bash
   # Componentes ya integrados en el dashboard
   cd apps/web
   npm run dev
   ```

3. **Uso**
   - Completa un análisis de sostenibilidad como empresa
   - Visita el dashboard y encontrarás el botón de visibilidad
   - Como inversionista, ve a `/investors` para ver empresas disponibles

Este feature conecta exitosamente empresas sostenibles con capital de inversión responsable, creando un ecosistema completo de finanzas sostenibles.
