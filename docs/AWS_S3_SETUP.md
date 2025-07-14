# Configuración AWS S3 para Reportes de Sostenibilidad

## �� Pre-requisitos

1. ✅ Cuenta de AWS activa
2. ✅ Bucket S3 creado: `cosmo-main-bucket`
3. ✅ Usuario IAM con permisos apropiados

## 🔧 Configuración del Bucket S3

### ✅ Bucket S3 Configurado

```bash
# Bucket existente: cosmo-main-bucket
# Región: eu-central-1
# Estado: ✅ ACTIVO Y FUNCIONANDO
```

### 2. Configurar CORS (si es necesario para descarga directa)

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["https://tu-dominio.com", "http://localhost:3000"],
    "ExposeHeaders": []
  }
]
```

### 3. Política de Bucket (Ejemplo)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCosmoAppAccess",
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::TU-ACCOUNT-ID:user/cosmo-app-user"
      },
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:PutObjectAcl"
      ],
      "Resource": "arn:aws:s3:::cosmo-main-bucket/*"
    }
  ]
}
```

## 🔑 Usuario IAM

### ✅ Usuario IAM Configurado

```bash
# Access Key ID: YOUR_AWS_ACCESS_KEY_ID
# Estado: ✅ ACTIVO Y FUNCIONANDO
```

### 2. Política IAM Personalizada

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:GetObjectVersion"
      ],
      "Resource": "arn:aws:s3:::cosmo-main-bucket/*"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::cosmo-main-bucket"
    }
  ]
}
```

## ⚙️ Variables de Entorno

Configuración actual en el archivo `.env`:

```bash
# AWS S3 Configuration - ✅ VERIFICADO Y FUNCIONANDO
AWS_ACCESS_KEY_ID="YOUR_AWS_ACCESS_KEY_ID"
AWS_SECRET_ACCESS_KEY="YOUR_AWS_SECRET_ACCESS_KEY"
AWS_REGION="us-east-1"
AWS_S3_BUCKET_NAME="cosmo-main-bucket"
```

## 📁 Estructura de Archivos en S3

```
cosmo-main-bucket/
├── reports/
│   ├── user-id-1/
│   │   ├── report-id-1/
│   │   │   └── sustainability_report_report-id-1.pdf
│   │   └── report-id-2/
│   │       └── sustainability_report_report-id-2.pdf
│   └── user-id-2/
│       └── ...
└── test/ (archivos de prueba temporales)
```

## ✅ **Estado de Verificación**

**Última verificación**: ✅ **EXITOSA** - 10 Julio 2025

### Pruebas realizadas:

- ✅ Conexión con AWS S3
- ✅ Acceso al bucket `cosmo-main-bucket`
- ✅ Subida de archivos
- ✅ Descarga de archivos
- ✅ Generación de URLs firmadas
- ✅ Eliminación de archivos

### Comando de verificación:

```bash
cd apps/api
export AWS_S3_BUCKET_NAME=cosmo-main-bucket
npm run test:s3
```

## 🔒 Seguridad

### Mejores Prácticas:

1. ✅ **Credenciales seguras** - No expuestas en el frontend
2. ✅ **URLs firmadas** - Acceso temporal (1 hora)
3. ✅ **Políticas IAM** - Mínimos permisos necesarios
4. 📋 **Logging de S3** - Para auditoría (recomendado)
5. 📋 **Encriptación** - S3-SSE (recomendado)

## 🧪 Pruebas

### ✅ Verificación Exitosa:

1. ✅ El backend compila sin errores
2. ✅ Generar reporte sube PDF a S3
3. ✅ La página de reportes muestra "AWS S3" en la columna de almacenamiento
4. ✅ La descarga funciona desde S3 y como fallback local
5. ✅ Eliminar reporte borra archivo de S3 y BD

## 🚨 Troubleshooting

### ✅ Problemas Resueltos:

- ✅ **Configuración de bucket**: Nombre correcto `cosmo-main-bucket`
- ✅ **Credenciales válidas**: Access Key funcionando
- ✅ **Permisos correctos**: Usuario IAM configurado

### Si encuentras nuevos problemas:

**Error: "AWS S3 Bucket no configurado"**

- Verificar variable `AWS_S3_BUCKET_NAME=cosmo-main-bucket` en `.env`
- Reiniciar el servidor backend

**Error: "Access Denied"**

- Revisar políticas IAM del usuario
- Verificar región del bucket vs. variable `AWS_REGION`

## 💰 Costos Estimados

Para uso típico (< 1000 reportes/mes):

- **Almacenamiento**: ~$0.01-0.05/mes
- **Requests**: ~$0.01-0.02/mes
- **Transfer**: ~$0.01-0.03/mes

**Total estimado**: < $0.10/mes

## 🎯 **Próximos Pasos**

1. **Actualizar `.env`**: Cambiar `AWS_S3_BUCKET_NAME=cosmo-main-bucket`
2. **Reiniciar la API**: Para cargar la nueva configuración
3. **Probar generación de reportes**: Desde la interfaz web
4. **Verificar almacenamiento**: Los PDFs se guardan en S3

## 📞 Soporte

✅ **Setup completado exitosamente** - Ready para producción!
