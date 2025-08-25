import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { getMetadataArgsStorage } from "typeorm";

async function bootstrap() {
  // Verificar metadatos de entidades
  const metadataStorage = getMetadataArgsStorage();
  console.log(
    `Inicializando API con ${metadataStorage.tables.length} entidades registradas.`
  );

  const app = await NestFactory.create(AppModule);

  // Seguridad
  app.use(helmet());

  // Habilitar CORS con configuración dinámica para desarrollo y producción
  const allowedOrigins = [];
  
  if (process.env.NODE_ENV === 'production') {
    // Producción: usar dominios reales
    if (process.env.CORS_ORIGIN) {
      allowedOrigins.push(...process.env.CORS_ORIGIN.split(','));
    }
    if (process.env.ALLOWED_ORIGINS) {
      allowedOrigins.push(...process.env.ALLOWED_ORIGINS.split(','));
    }
    if (process.env.FRONTEND_URL) {
      allowedOrigins.push(process.env.FRONTEND_URL);
    }
    if (process.env.NEXTAUTH_URL) {
      allowedOrigins.push(process.env.NEXTAUTH_URL);
    }
  } else {
    // Desarrollo: usar localhost y contenedores
    allowedOrigins.push(
      "http://localhost:3000",
      "http://127.0.0.1:3000", 
      "http://web:3000"
    );
  }

  console.log("🌐 CORS configured for origins:", allowedOrigins);
  
  app.enableCors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  });

  // Configurar validación global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true, // Permitir conversiones implícitas
      },
    })
  );

  // Configurar Swagger
  const config = new DocumentBuilder()
    .setTitle("Cosmo API")
    .setDescription(
      "API para la plataforma Cosmo de seguimiento de gastos con enfoque en sostenibilidad"
    )
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api", app, document);

  // Iniciar el servidor en el puerto configurado
  const port = process.env.PORT || 4000;
  await app.listen(port);
  
  const apiBaseUrl = process.env.NODE_ENV === 'production' 
    ? (process.env.NEXT_PUBLIC_API_URL || process.env.FRONTEND_URL || 'https://simplycosmo.com')
    : `http://localhost:${port}`;
    
  console.log(`La aplicación está corriendo en: ${apiBaseUrl}`);
  console.log(`Swagger disponible en: ${apiBaseUrl}/api`);
}

bootstrap();
