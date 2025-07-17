import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { OpenAIApi, Configuration } from "openai";
import axios from "axios";
import {
  AiMessage,
  AiProvider,
  AiProviderOptions,
  AiProviderResponse,
} from "../interfaces/ai-provider.interface";
import {
  ChatCompletionOptions,
  ExtendedConfiguration,
} from "../types/openai-config.types";

@Injectable()
export class DeepSeekProvider implements AiProvider {
  private openai!: OpenAIApi;
  private readonly logger = new Logger(DeepSeekProvider.name);
  readonly providerName = "deepseek";

  constructor(private configService: ConfigService) {
    // Inicializar cliente de DeepSeek con la clave API desde las variables de entorno
    const apiKey = this.configService.get<string>("DEEPSEEK_API_KEY") || "";

    this.logger.debug(
      `Inicializando DeepSeekProvider con API key: ${apiKey.substring(0, 7)}...`
    );

    const baseURL = "https://api.deepseek.com/v1";
    this.logger.debug(`Usando URL base para DeepSeek: ${baseURL}`);

    try {
      // Crear una configuración personalizada con un cliente Axios explícito
      const axiosInstance = axios.create({
        baseURL,
        timeout: 90000, // 90 segundos timeout
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
      });

      // Usar la configuración estándar de OpenAI con nuestro cliente Axios
      const configuration = new Configuration({
        apiKey,
      });

      // Crear la instancia de OpenAI con nuestra configuración
      this.openai = new OpenAIApi(configuration);

      // Reemplazar el cliente HTTP interno con nuestro cliente personalizado
      (this.openai as any).axios = axiosInstance;

      this.logger.debug(
        "Cliente DeepSeek inicializado correctamente con autorización explícita"
      );
    } catch (error: any) {
      this.logger.error(
        `Error al inicializar el cliente DeepSeek: ${error.message}`,
        error.stack
      );
    }
  }

  /**
   * Método auxiliar para reintentos con backoff exponencial
   */
  private async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Determina si un error es temporal y se puede reintentar
   */
  private isRetryableError(error: any): boolean {
    const retryableErrors = [
      "aborted",
      "timeout",
      "ECONNRESET",
      "ENOTFOUND",
      "ECONNREFUSED",
      "ETIMEDOUT",
      "socket hang up",
    ];

    const errorMessage = error.message?.toLowerCase() || "";
    const errorCode = error.code?.toLowerCase() || "";

    return (
      retryableErrors.some(
        (retryableError) =>
          errorMessage.includes(retryableError) ||
          errorCode.includes(retryableError)
      ) || error.response?.status >= 500
    );
  }

  /**
   * Procesa mensajes con la API de DeepSeek con reintentos automáticos
   */
  async processPrompt<T>(
    messages: AiMessage[],
    options: AiProviderOptions
  ): Promise<AiProviderResponse<T>> {
    const maxRetries = 3;
    const baseDelay = 1000; // 1 segundo base
    let lastError: any;

    // Obtener opciones con valores por defecto
    const {
      model = this.configService.get<string>("DEEPSEEK_MODEL") ||
        "deepseek-chat",
      temperature = 0.3,
      maxTokens = this.configService.get<number>("DEEPSEEK_MAX_TOKENS") || 2000,
      topP = 1,
      frequencyPenalty = 0,
      presencePenalty = 0,
      responseFormat,
    } = options;

    // Implementar reintentos con backoff exponencial
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const startTime = Date.now();

      try {
        this.logger.debug(
          `Intento ${attempt}/${maxRetries} - Enviando solicitud a DeepSeek`
        );

        // Crear la solicitud a la API de DeepSeek
        const completionOptions: ChatCompletionOptions = {
          model,
          temperature,
          max_tokens: maxTokens,
          top_p: topP,
          frequency_penalty: frequencyPenalty,
          presence_penalty: presencePenalty,
          messages: messages as any,
        };

        // Verificar si la configuración de OpenAI está correcta
        if (!this.openai) {
          throw new Error("El cliente OpenAI no está inicializado");
        }

        let responseContent: string | undefined;
        let processingTime: number;
        let usage: any;

        // Intentar con OpenAI SDK primero
        try {
          const completion = await this.openai.createChatCompletion(
            completionOptions as any
          );

          responseContent = completion.data.choices[0]?.message?.content;
          processingTime = Date.now() - startTime;
          usage = completion.data.usage;

          if (!responseContent) {
            throw new Error("No se recibió respuesta de DeepSeek");
          }
        } catch (openaiError: any) {
          // Si falla, intentar con una solicitud Axios directa como último recurso
          this.logger.warn(
            `Error en solicitud con OpenAI: ${openaiError.message}, intentando con Axios directo`
          );

          const apiKey =
            this.configService.get<string>("DEEPSEEK_API_KEY") || "";
          const axiosResp = await axios.post(
            "https://api.deepseek.com/v1/chat/completions",
            completionOptions,
            {
              timeout: 90000, // 90 segundos timeout
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
              },
            }
          );

          responseContent = axiosResp.data.choices[0]?.message?.content;
          processingTime = Date.now() - startTime;
          usage = axiosResp.data.usage;

          if (!responseContent) {
            throw new Error(
              "No se recibió respuesta de DeepSeek con Axios directo"
            );
          }
        }

        this.logger.debug(
          `Procesamiento de DeepSeek completado en ${processingTime}ms. Tokens: ${
            usage?.total_tokens || "desconocido"
          }`
        );

        // Validar que tenemos una respuesta válida
        if (!responseContent) {
          throw new Error("No se pudo obtener respuesta válida de DeepSeek");
        }

        // Para formatos JSON, intentar parsear la respuesta
        let parsedResult: T;
        try {
          parsedResult =
            responseFormat === "json_object"
              ? (JSON.parse(responseContent) as T)
              : (responseContent as unknown as T);
        } catch (e) {
          // Si no es JSON, devolver como texto
          parsedResult = responseContent as unknown as T;
        }

        // Si llegamos aquí, la operación fue exitosa
        return {
          result: parsedResult,
          model,
          usage: {
            promptTokens: usage?.prompt_tokens || 0,
            completionTokens: usage?.completion_tokens || 0,
            totalTokens: usage?.total_tokens || 0,
          },
          processingTime,
        };
      } catch (error: any) {
        lastError = error;

        this.logger.error(
          `Intento ${attempt}/${maxRetries} falló: ${error.message}`
        );

        // Si es el último intento o el error no es reintentable, lanzar el error
        if (attempt === maxRetries || !this.isRetryableError(error)) {
          this.logger.error(
            `Error final en procesamiento de DeepSeek tras ${attempt} intentos: ${error.message}`,
            error.stack
          );

          // Añadir información adicional de error si está disponible
          if (error.response) {
            this.logger.error(
              `Detalles de la respuesta de error: ${JSON.stringify(
                {
                  status: error.response.status,
                  statusText: error.response.statusText,
                  data: error.response.data,
                },
                null,
                2
              )}`
            );
          }

          throw new Error(
            `Error en procesamiento de DeepSeek: ${error.message}`
          );
        }

        // Calcular delay con backoff exponencial
        const delay = baseDelay * Math.pow(2, attempt - 1);
        this.logger.warn(`Esperando ${delay}ms antes del siguiente intento...`);
        await this.sleep(delay);
      }
    }

    // Esta línea nunca debería ejecutarse, pero TypeScript lo requiere
    throw new Error(
      `Error en procesamiento de DeepSeek: ${lastError?.message || "Error desconocido"}`
    );
  }
}
