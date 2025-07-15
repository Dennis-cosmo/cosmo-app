import { Injectable, Logger } from "@nestjs/common";
import { EventEmitter } from "events";

export interface ProfileSyncEvent {
  userId: string;
  profileId: string;
  analysisId: string;
  action: "created" | "updated" | "synced";
  timestamp: Date;
  metrics: {
    overallSustainabilityScore: number;
    totalAnalysesCompleted: number;
    taxonomyAlignmentPercentage?: number;
  };
}

export interface ProfileMetricsChangedEvent {
  userId: string;
  profileId: string;
  oldMetrics: {
    overallSustainabilityScore?: number;
    totalAnalysesCompleted?: number;
  };
  newMetrics: {
    overallSustainabilityScore: number;
    totalAnalysesCompleted: number;
    taxonomyAlignmentPercentage?: number;
  };
  timestamp: Date;
}

@Injectable()
export class ProfileSyncEventsService extends EventEmitter {
  private readonly logger = new Logger(ProfileSyncEventsService.name);

  constructor() {
    super();
    this.setMaxListeners(100); // Permitir muchos listeners
    this.setupDefaultListeners();
  }

  /**
   * Emite un evento cuando un perfil se sincroniza exitosamente
   */
  emitProfileSynced(event: ProfileSyncEvent): void {
    this.logger.debug(
      `📡 Emitiendo evento de sincronización para usuario ${event.userId}`
    );
    this.emit("profile.synced", event);
    this.emit(`profile.synced.${event.userId}`, event); // Evento específico del usuario
  }

  /**
   * Emite un evento cuando las métricas de un perfil cambian significativamente
   */
  emitMetricsChanged(event: ProfileMetricsChangedEvent): void {
    const scoreDifference = Math.abs(
      (event.newMetrics.overallSustainabilityScore || 0) -
        (event.oldMetrics.overallSustainabilityScore || 0)
    );

    // Solo emitir si hay un cambio significativo (>= 5%)
    if (
      scoreDifference >= 5 ||
      event.newMetrics.totalAnalysesCompleted !==
        event.oldMetrics.totalAnalysesCompleted
    ) {
      this.logger.log(
        `📊 Cambio significativo en métricas para usuario ${event.userId}: ${event.oldMetrics.overallSustainabilityScore}% → ${event.newMetrics.overallSustainabilityScore}%`
      );
      this.emit("profile.metrics.changed", event);
      this.emit(`profile.metrics.changed.${event.userId}`, event);
    }
  }

  /**
   * Emite un evento cuando un perfil se vuelve visible a inversionistas
   */
  emitProfileBecameVisible(userId: string, profileId: string): void {
    this.logger.log(
      `🌟 Perfil ${profileId} del usuario ${userId} ahora es visible a inversionistas`
    );
    this.emit("profile.became.visible", {
      userId,
      profileId,
      timestamp: new Date(),
    });
  }

  /**
   * Suscribirse a eventos de sincronización de un usuario específico
   */
  onUserProfileSynced(
    userId: string,
    callback: (event: ProfileSyncEvent) => void
  ): void {
    this.on(`profile.synced.${userId}`, callback);
  }

  /**
   * Suscribirse a eventos de cambios de métricas de un usuario específico
   */
  onUserMetricsChanged(
    userId: string,
    callback: (event: ProfileMetricsChangedEvent) => void
  ): void {
    this.on(`profile.metrics.changed.${userId}`, callback);
  }

  /**
   * Suscribirse a todos los eventos de sincronización
   */
  onAnyProfileSynced(callback: (event: ProfileSyncEvent) => void): void {
    this.on("profile.synced", callback);
  }

  /**
   * Suscribirse a eventos de perfiles que se vuelven visibles
   */
  onProfileBecameVisible(callback: (event: any) => void): void {
    this.on("profile.became.visible", callback);
  }

  /**
   * Desuscribirse de eventos de un usuario específico
   */
  removeUserListeners(userId: string): void {
    this.removeAllListeners(`profile.synced.${userId}`);
    this.removeAllListeners(`profile.metrics.changed.${userId}`);
  }

  /**
   * Obtener estadísticas de eventos activos
   */
  getEventStats(): {
    totalListeners: number;
    eventNames: string[];
    userSpecificEvents: string[];
  } {
    const eventNames = this.eventNames() as string[];
    const userSpecificEvents = eventNames.filter(
      (name) =>
        name.includes(".") &&
        (name.includes("synced.") || name.includes("changed."))
    );

    return {
      totalListeners:
        this.listenerCount("profile.synced") +
        this.listenerCount("profile.metrics.changed") +
        this.listenerCount("profile.became.visible"),
      eventNames,
      userSpecificEvents,
    };
  }

  /**
   * Configura listeners por defecto para logging y monitoring
   */
  private setupDefaultListeners(): void {
    // Logging de eventos importantes
    this.on("profile.synced", (event: ProfileSyncEvent) => {
      this.logger.debug(
        `✅ Perfil sincronizado: ${event.profileId} para usuario ${event.userId} con score ${event.metrics.overallSustainabilityScore}%`
      );
    });

    this.on("profile.metrics.changed", (event: ProfileMetricsChangedEvent) => {
      this.logger.log(
        `📈 Métricas cambiaron para usuario ${event.userId}: Score ${event.oldMetrics.overallSustainabilityScore}% → ${event.newMetrics.overallSustainabilityScore}%`
      );
    });

    this.on("profile.became.visible", (event: any) => {
      this.logger.log(
        `🌟 Perfil ${event.profileId} del usuario ${event.userId} ahora es visible a inversionistas`
      );
    });

    // Manejo de errores
    this.on("error", (error: Error) => {
      this.logger.error(
        `❌ Error en sistema de eventos: ${error.message}`,
        error.stack
      );
    });

    // Monitoreo de memoria
    this.on("newListener", (eventName: string) => {
      if (this.listenerCount(eventName) > 50) {
        this.logger.warn(
          `⚠️ Muchos listeners para evento ${eventName}: ${this.listenerCount(eventName)}`
        );
      }
    });
  }

  /**
   * Limpia todos los listeners (útil para testing y shutdown)
   */
  cleanup(): void {
    this.removeAllListeners();
    this.logger.log("🧹 Todos los event listeners han sido limpiados");
  }
}
