import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

const AWS = require("aws-sdk");

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private readonly s3: any;
  private readonly bucketName: string;

  constructor(private readonly configService: ConfigService) {
    // Configurar AWS S3 con firma V4 explícita
    AWS.config.update({
      accessKeyId: this.configService.get("AWS_ACCESS_KEY_ID"),
      secretAccessKey: this.configService.get("AWS_SECRET_ACCESS_KEY"),
      region: this.configService.get("AWS_REGION", "us-east-1"),
      signatureVersion: "v4", // Forzar firma V4
    });

    this.s3 = new AWS.S3({
      accessKeyId: this.configService.get("AWS_ACCESS_KEY_ID"),
      secretAccessKey: this.configService.get("AWS_SECRET_ACCESS_KEY"),
      region: this.configService.get("AWS_REGION", "us-east-1"),
      signatureVersion: "v4", // Forzar firma V4
      s3ForcePathStyle: false, // Usar virtual-hosted-style URLs
      useAccelerateEndpoint: false,
    });

    this.bucketName = this.configService.get("AWS_S3_BUCKET_NAME") || "";

    if (!this.bucketName) {
      this.logger.warn("AWS_S3_BUCKET_NAME no está configurado");
    }

    this.logger.log(
      `🔧 S3 configurado con región: ${this.configService.get("AWS_REGION", "us-east-1")}, bucket: ${this.bucketName}`
    );
  }

  /**
   * Sube un archivo PDF a S3
   */
  async uploadPdf(
    buffer: Buffer,
    fileName: string,
    userId: string,
    reportId: string
  ): Promise<string> {
    try {
      if (!this.bucketName) {
        throw new Error("AWS S3 Bucket no configurado");
      }

      const key = `reports/${userId}/${reportId}/${fileName}`;

      const uploadParams: any = {
        Bucket: this.bucketName,
        Key: key,
        Body: buffer,
        ContentType: "application/pdf",
        ContentDisposition: `attachment; filename="${fileName}"`,
        Metadata: {
          userId,
          reportId,
          uploadDate: new Date().toISOString(),
        },
      };

      const result = await this.s3.upload(uploadParams).promise();

      this.logger.log(`PDF subido exitosamente a S3: ${result.Location}`);
      return result.Location;
    } catch (error: any) {
      this.logger.error(`Error subiendo PDF a S3: ${error.message}`);
      throw new Error(`No se pudo subir el archivo a S3: ${error.message}`);
    }
  }

  /**
   * Sube un archivo Excel a S3
   */
  async uploadExcel(
    buffer: Buffer,
    fileName: string,
    userId: string,
    reportId: string
  ): Promise<string> {
    try {
      if (!this.bucketName) {
        throw new Error("AWS S3 Bucket no configurado");
      }

      const key = `reports/${userId}/${reportId}/${fileName}`;

      const uploadParams: any = {
        Bucket: this.bucketName,
        Key: key,
        Body: buffer,
        ContentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ContentDisposition: `attachment; filename="${fileName}"`,
        Metadata: {
          userId,
          reportId,
          uploadDate: new Date().toISOString(),
          fileType: "excel",
        },
      };

      const result = await this.s3.upload(uploadParams).promise();

      this.logger.log(`Excel subido exitosamente a S3: ${result.Location}`);
      return result.Location;
    } catch (error: any) {
      this.logger.error(`Error subiendo Excel a S3: ${error.message}`);
      throw new Error(`No se pudo subir el archivo Excel a S3: ${error.message}`);
    }
  }

  /**
   * Obtiene un PDF de S3
   */
  async downloadPdf(
    userId: string,
    reportId: string,
    fileName: string
  ): Promise<Buffer> {
    try {
      if (!this.bucketName) {
        throw new Error("AWS S3 Bucket no configurado");
      }

      const key = `reports/${userId}/${reportId}/${fileName}`;

      const downloadParams: any = {
        Bucket: this.bucketName,
        Key: key,
      };

      const result = await this.s3.getObject(downloadParams).promise();

      if (!result.Body) {
        throw new Error("Archivo no encontrado en S3");
      }

      return result.Body as Buffer;
    } catch (error: any) {
      this.logger.error(`Error descargando PDF de S3: ${error.message}`);
      throw new Error(
        `No se pudo descargar el archivo de S3: ${error.message}`
      );
    }
  }

  /**
   * Elimina un PDF de S3
   */
  async deletePdf(
    userId: string,
    reportId: string,
    fileName: string
  ): Promise<void> {
    try {
      if (!this.bucketName) {
        throw new Error("AWS S3 Bucket no configurado");
      }

      const key = `reports/${userId}/${reportId}/${fileName}`;

      const deleteParams: any = {
        Bucket: this.bucketName,
        Key: key,
      };

      await this.s3.deleteObject(deleteParams).promise();

      this.logger.log(`PDF eliminado de S3: ${key}`);
    } catch (error: any) {
      this.logger.error(`Error eliminando PDF de S3: ${error.message}`);
      throw new Error(`No se pudo eliminar el archivo de S3: ${error.message}`);
    }
  }

  /**
   * Genera URL firmada para descarga temporal
   */
  async getSignedDownloadUrl(
    userId: string,
    reportId: string,
    fileName: string,
    expiresIn: number = 3600 // 1 hora por defecto
  ): Promise<string> {
    try {
      if (!this.bucketName) {
        throw new Error("AWS S3 Bucket no configurado");
      }

      // Validar credenciales
      if (
        !this.configService.get("AWS_ACCESS_KEY_ID") ||
        !this.configService.get("AWS_SECRET_ACCESS_KEY")
      ) {
        throw new Error("Credenciales AWS no configuradas");
      }

      const key = `reports/${userId}/${reportId}/${fileName}`;

      // Verificar que el archivo existe antes de generar URL
      try {
        await this.s3
          .headObject({
            Bucket: this.bucketName,
            Key: key,
          })
          .promise();
      } catch (headError: any) {
        if (headError.code === "NotFound") {
          throw new Error(`Archivo no encontrado en S3: ${key}`);
        }
        this.logger.warn(
          `Advertencia al verificar archivo: ${headError.message}`
        );
      }

      const signedUrlParams = {
        Bucket: this.bucketName,
        Key: key,
        Expires: expiresIn,
        ResponseContentDisposition: `attachment; filename="${fileName}"`,
        ResponseContentType: "application/pdf",
      };

      this.logger.log(
        `🔗 Generando URL firmada para: ${key} (expira en ${expiresIn}s)`
      );

      const signedUrl = await this.s3.getSignedUrlPromise(
        "getObject",
        signedUrlParams
      );

      this.logger.log(
        `✅ URL firmada generada exitosamente. Longitud: ${signedUrl.length}`
      );

      // Log de debugging (sin exponer la URL completa en producción)
      if (process.env.NODE_ENV !== "production") {
        this.logger.debug(`URL generada: ${signedUrl.substring(0, 100)}...`);
      }

      return signedUrl;
    } catch (error: any) {
      this.logger.error(
        `❌ Error generando URL firmada para ${userId}/${reportId}/${fileName}: ${error.message}`
      );
      throw new Error(`No se pudo generar URL de descarga: ${error.message}`);
    }
  }

  /**
   * Verifica si S3 está configurado correctamente
   */
  isConfigured(): boolean {
    return !!(
      this.bucketName &&
      this.configService.get("AWS_ACCESS_KEY_ID") &&
      this.configService.get("AWS_SECRET_ACCESS_KEY")
    );
  }

  /**
   * Verifica la conectividad y configuración de AWS S3
   */
  async testS3Connection(): Promise<{
    success: boolean;
    message: string;
    details?: any;
  }> {
    try {
      if (!this.isConfigured()) {
        return {
          success: false,
          message:
            "S3 no está configurado correctamente. Faltan credenciales o bucket.",
        };
      }

      // Intentar listar objetos del bucket (solo para verificar permisos)
      const listParams = {
        Bucket: this.bucketName,
        MaxKeys: 1, // Solo necesitamos verificar que podemos acceder
      };

      const result = await this.s3.listObjectsV2(listParams).promise();

      return {
        success: true,
        message: "Conexión S3 exitosa",
        details: {
          bucket: this.bucketName,
          region: this.configService.get("AWS_REGION", "us-east-1"),
          objectCount: result.KeyCount || 0,
        },
      };
    } catch (error: any) {
      this.logger.error(`❌ Error en test de conexión S3: ${error.message}`);
      return {
        success: false,
        message: `Error de conexión S3: ${error.message}`,
        details: {
          bucket: this.bucketName,
          region: this.configService.get("AWS_REGION", "us-east-1"),
          errorCode: error.code,
        },
      };
    }
  }
}
