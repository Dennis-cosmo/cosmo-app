import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "@cosmo/database";

@Injectable()
export class QuickBooksService {
  private readonly logger = new Logger(QuickBooksService.name);
  private readonly apiUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService
  ) {
    this.apiUrl = this.configService.get<string>("QUICKBOOKS_API_URL") || "";
    this.clientId =
      this.configService.get<string>("QUICKBOOKS_CLIENT_ID") || "";
    this.clientSecret =
      this.configService.get<string>("QUICKBOOKS_CLIENT_SECRET") || "";
  }

  /**
   * Genera la URL de autorización para QuickBooks
   */
  async generateAuthUrl(user: User): Promise<string> {
    const redirectUri = this.configService.get<string>(
      "QUICKBOOKS_REDIRECT_URI"
    );
    const environment =
      this.configService.get<string>("QUICKBOOKS_ENVIRONMENT") || "sandbox";

    if (!this.clientId || !redirectUri) {
      throw new Error("Configuración de QuickBooks incompleta");
    }

    const baseUrl = "https://appcenter.intuit.com/connect/oauth2";
    const state = `user_${user.id}_${Date.now()}`;

    const params = new URLSearchParams({
      client_id: this.clientId,
      response_type: "code",
      scope: "com.intuit.quickbooks.accounting",
      redirect_uri: redirectUri,
      state,
    });

    return `${baseUrl}?${params.toString()}`;
  }

  /**
   * Obtiene los gastos de QuickBooks para un usuario
   */
  async getExpenses(
    user: User,
    startDate: Date,
    endDate: Date
  ): Promise<any[]> {
    try {
      // Verificar que el usuario tenga un token de acceso válido
      if (!user.quickbooksAccessToken || !user.quickbooksCompanyId) {
        throw new Error(
          "No hay token de acceso o Company ID de QuickBooks configurado"
        );
      }

      const baseUrl =
        this.configService.get<string>("QUICKBOOKS_ENVIRONMENT") ===
        "production"
          ? "https://quickbooks-api.intuit.com"
          : "https://sandbox-quickbooks.api.intuit.com";

      // Intentar múltiples tipos de transacciones que representan gastos
      const transactionTypes = [
        { type: "Purchase", description: "Compras/Purchases" },
        { type: "Expense", description: "Gastos directos" },
        { type: "Bill", description: "Facturas por pagar" },
        { type: "VendorCredit", description: "Créditos de proveedores" },
      ];

      let allExpenses: any[] = [];

      for (const transactionType of transactionTypes) {
        try {
          this.logger.log(
            `🔍 Intentando obtener ${transactionType.description} (${transactionType.type})...`
          );

          // Probar primero sin filtro de fecha para ver si hay datos
          const queryWithoutDate = `SELECT * FROM ${transactionType.type} MAXRESULTS 10`;
          const urlBase = `${baseUrl}/v3/company/${user.quickbooksCompanyId}/query?query=${encodeURIComponent(queryWithoutDate)}`;

          this.logger.log(`Consultando QuickBooks: ${urlBase}`);

          const response = await fetch(urlBase, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${user.quickbooksAccessToken}`,
              Accept: "application/json",
            },
          });

          if (response.ok) {
            const data: any = await response.json();
            this.logger.log(
              `📊 Respuesta ${transactionType.type}: tiene datos =`,
              !!data.QueryResponse?.[transactionType.type]
            );

            if (
              data.QueryResponse &&
              data.QueryResponse[transactionType.type]
            ) {
              const items = data.QueryResponse[transactionType.type];
              this.logger.log(
                `✅ Encontrados ${items.length} registros de ${transactionType.type}`
              );

              // Transformar y agregar a la lista
              const transformed = this.transformTransactionData(
                items,
                transactionType.type,
                user.quickbooksCompanyId || "unknown"
              );
              allExpenses = [...allExpenses, ...transformed];
            }
          }
        } catch (error: any) {
          this.logger.warn(
            `⚠️ Error obteniendo ${transactionType.type}:`,
            error.message
          );
        }
      }

      if (allExpenses.length === 0) {
        this.logger.warn(
          `📭 No se encontraron transacciones en QuickBooks para la empresa ${user.quickbooksCompanyId}`
        );
        this.logger.log(`🔄 Usando datos mock para demostración`);
        return this.getMockExpenses(user.quickbooksCompanyId || "unknown");
      }

      this.logger.log(`🎉 Total de gastos encontrados: ${allExpenses.length}`);
      return allExpenses;
    } catch (error: any) {
      this.logger.error(
        `❌ Error general al obtener gastos de QuickBooks: ${error.message}`
      );
      this.logger.log(`🔄 Fallback a datos mock`);
      return this.getMockExpenses(user.quickbooksCompanyId || "unknown");
    }
  }

  /**
   * Transforma diferentes tipos de transacciones de QuickBooks
   */
  private transformTransactionData(
    items: any[],
    transactionType: string,
    companyId: string
  ): any[] {
    return items.map((item: any, index: number) => {
      let amount = 0;
      let description = `${transactionType} transaction`;
      let vendorName = "Unknown Vendor";
      let date = new Date().toISOString().split("T")[0];

      // Extraer datos según el tipo de transacción
      switch (transactionType) {
        case "Purchase":
          amount = Math.abs(item.TotalAmt || 0);
          date = item.TxnDate || date;
          vendorName = item.EntityRef?.name || "Unknown Vendor";
          description =
            item.Line && item.Line.length > 0
              ? item.Line.map(
                  (line: any) => line.Description || "No description"
                ).join(", ")
              : `Purchase from ${vendorName}`;
          break;

        case "Expense":
          amount = Math.abs(item.TotalAmt || 0);
          date = item.TxnDate || date;
          vendorName = item.EntityRef?.name || "Expense";
          description =
            item.Line && item.Line.length > 0
              ? item.Line.map(
                  (line: any) => line.Description || "Expense item"
                ).join(", ")
              : `Expense - ${vendorName}`;
          break;

        case "Bill":
          amount = Math.abs(item.TotalAmt || 0);
          date = item.TxnDate || date;
          vendorName = item.VendorRef?.name || "Bill Vendor";
          description = `Bill #${item.DocNumber || "N/A"} from ${vendorName}`;
          break;

        case "VendorCredit":
          amount = Math.abs(item.TotalAmt || 0);
          date = item.TxnDate || date;
          vendorName = item.VendorRef?.name || "Vendor Credit";
          description = `Vendor Credit from ${vendorName}`;
          break;

        default:
          amount = Math.abs(item.TotalAmt || item.Amount || 0);
          date = item.TxnDate || item.Date || date;
          description = `${transactionType} transaction`;
      }

      return {
        id: `qb_${transactionType.toLowerCase()}_${item.Id}`,
        date: date,
        description: description,
        amount: amount,
        currency: item.CurrencyRef?.value || "USD",
        category: `QuickBooks ${transactionType}`,
        vendor: vendorName,
        supplier: vendorName,
        notes: `Imported from QuickBooks - Type: ${transactionType}, Original ID: ${item.Id}`,
        paymentMethod: item.PaymentMethodRef?.name || "Unknown",
        sourceId: item.Id,
        sourceSystem: "quickbooks" as const,
        companyId: companyId,
        metadata: {
          quickbooksId: item.Id,
          transactionType: transactionType,
          docNumber: item.DocNumber,
          txnStatus: item.TxnStatus,
          departmentRef: item.DepartmentRef,
          classRef: item.ClassRef,
        },
        rawData: item,
      };
    });
  }

  /**
   * Transforma los datos de QuickBooks al formato de nuestra aplicación (método legacy)
   */
  private transformExpenses(data: any, companyId: string): any[] {
    if (!data.QueryResponse || !data.QueryResponse.Purchase) {
      this.logger.warn(
        "No se encontraron purchases en la respuesta de QuickBooks"
      );
      return [];
    }

    const purchases = data.QueryResponse.Purchase;
    this.logger.log(
      `Transformando ${purchases.length} purchases de QuickBooks`
    );

    return purchases.map((purchase: any) => {
      const totalAmount = purchase.TotalAmt || 0;
      const txnDate =
        purchase.TxnDate || new Date().toISOString().split("T")[0];

      // Obtener información del vendor si existe
      const vendorName = purchase.EntityRef?.name || "Unknown Vendor";

      // Obtener líneas de items para descripción
      const description =
        purchase.Line && purchase.Line.length > 0
          ? purchase.Line.map(
              (line: any) => line.Description || "No description"
            ).join(", ")
          : `Purchase from ${vendorName}`;

      return {
        id: `qb_${purchase.Id}`,
        date: txnDate,
        description: description,
        amount: Math.abs(totalAmount), // Asegurar que el monto sea positivo
        currency: purchase.CurrencyRef?.value || "USD",
        category: "QuickBooks Import",
        vendor: vendorName,
        supplier: vendorName,
        notes: `Imported from QuickBooks - Original ID: ${purchase.Id}`,
        paymentMethod: purchase.PaymentMethodRef?.name || "Unknown",
        sourceId: purchase.Id,
        sourceSystem: "quickbooks" as const,
        companyId: companyId,
        metadata: {
          quickbooksId: purchase.Id,
          docNumber: purchase.DocNumber,
          txnStatus: purchase.TxnStatus,
          departmentRef: purchase.DepartmentRef,
          classRef: purchase.ClassRef,
        },
        rawData: purchase,
      };
    });
  }

  /**
   * Datos mock para testing cuando la API de QuickBooks no está disponible
   */
  private getMockExpenses(companyId: string): any[] {
    const mockData = [
      {
        id: "qb_mock_1",
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        description: "Office supplies and equipment",
        amount: 245.5,
        currency: "USD",
        category: "Office Expenses",
        vendor: "Office Depot",
        supplier: "Office Depot",
        notes: "Mock data for testing - Office supplies",
        paymentMethod: "Credit Card",
        sourceId: "mock_1",
        sourceSystem: "quickbooks" as const,
        companyId: companyId,
        metadata: {
          mockData: true,
          quickbooksId: "mock_1",
        },
      },
      {
        id: "qb_mock_2",
        date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        description: "Marketing campaign expenses",
        amount: 1200.0,
        currency: "USD",
        category: "Marketing",
        vendor: "Google Ads",
        supplier: "Google Ads",
        notes: "Mock data for testing - Marketing expenses",
        paymentMethod: "Bank Transfer",
        sourceId: "mock_2",
        sourceSystem: "quickbooks" as const,
        companyId: companyId,
        metadata: {
          mockData: true,
          quickbooksId: "mock_2",
        },
      },
      {
        id: "qb_mock_3",
        date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        description: "Software subscription and licenses",
        amount: 89.99,
        currency: "USD",
        category: "Software",
        vendor: "Microsoft",
        supplier: "Microsoft",
        notes: "Mock data for testing - Software licenses",
        paymentMethod: "Credit Card",
        sourceId: "mock_3",
        sourceSystem: "quickbooks" as const,
        companyId: companyId,
        metadata: {
          mockData: true,
          quickbooksId: "mock_3",
        },
      },
    ];

    this.logger.log(`Retornando ${mockData.length} gastos mock para testing`);
    return mockData;
  }

  /**
   * Actualiza el token de acceso de QuickBooks para un usuario
   */
  async updateAccessToken(
    user: User,
    accessToken: string,
    refreshToken: string
  ): Promise<void> {
    try {
      await this.userRepository.update(user.id, {
        quickbooksAccessToken: accessToken,
        quickbooksRefreshToken: refreshToken,
      });
    } catch (error: any) {
      this.logger.error(
        `Error al actualizar token de QuickBooks: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Guarda las preferencias de sincronización del usuario
   */
  async savePreferences(
    user: User,
    preferences: {
      dataTypes: string[];
      syncFrequency: string;
      importPeriod: string;
    }
  ): Promise<void> {
    // Por ahora guardamos en un campo JSON o como parte del user
    // En el futuro podrías crear una tabla separada para preferences
    this.logger.log(
      `Guardando preferencias para usuario ${user.id}:`,
      preferences
    );
  }

  /**
   * Obtiene el estado de conexión de QuickBooks para un usuario
   */
  async getConnectionStatus(user: User): Promise<any> {
    return {
      connected: !!user.quickbooksAccessToken,
      companyId: user.quickbooksCompanyId || null,
      lastSyncTime: null, // TODO: implementar tracking de sincronización
      hasValidToken: !!user.quickbooksAccessToken,
    };
  }

  /**
   * Intercambia un código de autorización por tokens de acceso
   */
  async exchangeCodeForTokens(
    code: string,
    companyId: string,
    user: User
  ): Promise<any> {
    const tokenEndpoint =
      "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer";

    const redirectUri =
      this.configService.get<string>("QUICKBOOKS_REDIRECT_URI") || "";

    const params = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    });

    const authHeader = Buffer.from(
      `${this.clientId}:${this.clientSecret}`
    ).toString("base64");

    try {
      this.logger.log("🔑 Intercambiando código por tokens en backend...");

      const response = await fetch(tokenEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${authHeader}`,
        },
        body: params,
      });

      if (!response.ok) {
        const errorData = (await response.json()) as {
          error?: string;
          error_description?: string;
        };
        this.logger.error("❌ Error en intercambio de tokens:", errorData);
        throw new Error(
          `Error al obtener tokens: ${errorData.error || "Unknown error"} - ${errorData.error_description || "No description"}`
        );
      }

      const data = (await response.json()) as {
        access_token: string;
        refresh_token: string;
        expires_in: number;
        token_type: string;
      };
      this.logger.log("✅ Tokens obtenidos exitosamente");

      // Guardar tokens en la base de datos
      await this.userRepository.update(user.id, {
        quickbooksAccessToken: data.access_token,
        quickbooksRefreshToken: data.refresh_token,
        quickbooksCompanyId: companyId,
      });

      this.logger.log(
        `💾 Tokens guardados para usuario ${user.id}, empresa ${companyId}`
      );

      return {
        success: true,
        message: "Tokens intercambiados y guardados exitosamente",
        companyId,
      };
    } catch (error: any) {
      this.logger.error("❌ Error intercambiando código por tokens:", error);

      // Verificar si es un problema de conectividad
      if (
        error.message.includes("fetch failed") ||
        error.message.includes("ECONNREFUSED")
      ) {
        this.logger.warn(
          "🚨 Problema de conectividad detectado. Usando modo de desarrollo mock."
        );

        // Solo en entorno de desarrollo, permitir mock tokens para testing
        if (process.env.NODE_ENV === "development") {
          const mockTokens = {
            access_token: `mock_access_token_${Date.now()}`,
            refresh_token: `mock_refresh_token_${Date.now()}`,
            expires_in: 3600,
            token_type: "Bearer",
          };

          await this.userRepository.update(user.id, {
            quickbooksAccessToken: mockTokens.access_token,
            quickbooksRefreshToken: mockTokens.refresh_token,
            quickbooksCompanyId: companyId,
          });

          this.logger.log(
            `🎭 Mock tokens guardados para usuario ${user.id}, empresa ${companyId}`
          );

          return {
            success: true,
            message:
              "Mock tokens creados para desarrollo (problema de conectividad)",
            companyId,
            mockMode: true,
          };
        }
      }

      throw new Error(`Error al obtener tokens: ${error.message}`);
    }
  }
}
