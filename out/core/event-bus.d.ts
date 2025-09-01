/**
 * Bus de Eventos del Microkernel
 *
 * Este componente implementa un patrón Publisher-Subscriber que permite
 * la comunicación desacoplada entre el kernel y los plugins.
 *
 * Características clave:
 * - Comunicación asíncrona
 * - Desacoplamiento entre emisores y receptores
 * - Soporte para múltiples suscriptores por evento
 * - Manejo de errores en los handlers
 */
import { IEventBus, KernelEvent, LogLevel } from './interfaces';
/**
 * Implementación del bus de eventos
 */
export declare class EventBus implements IEventBus {
    private eventHandlers;
    private logger?;
    constructor(logger?: (level: LogLevel, message: string, source: string) => void);
    /**
     * Emite un evento a todos los suscriptores
     *
     * @param event El evento a emitir
     */
    emit(event: KernelEvent): Promise<void>;
    /**
     * Suscribe un handler a un tipo de evento
     *
     * @param eventType Tipo de evento al que suscribirse
     * @param handler Función que manejará el evento
     */
    subscribe(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;
    /**
     * Desuscribe un handler de un tipo de evento
     *
     * @param eventType Tipo de evento
     * @param handler Handler a desuscribir
     */
    unsubscribe(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;
    /**
     * Limpia todas las suscripciones
     */
    clear(): void;
    /**
     * Obtiene estadísticas del bus de eventos
     */
    getStats(): {
        [eventType: string]: number;
    };
    /**
     * Obtiene la lista de tipos de eventos con suscriptores
     */
    getEventTypes(): string[];
    /**
     * Verifica si hay suscriptores para un tipo de evento
     */
    hasSubscribers(eventType: string): boolean;
    private log;
}
/**
 * Eventos predefinidos del sistema
 */
export declare const SystemEvents: {
    readonly KERNEL_STARTED: "kernel.started";
    readonly KERNEL_STOPPED: "kernel.stopped";
    readonly PLUGIN_REGISTERED: "plugin.registered";
    readonly PLUGIN_UNREGISTERED: "plugin.unregistered";
    readonly PLUGIN_ACTIVATED: "plugin.activated";
    readonly PLUGIN_DEACTIVATED: "plugin.deactivated";
    readonly PLUGIN_ERROR: "plugin.error";
    readonly CONFIG_CHANGED: "config.changed";
    readonly CUSTOM: "custom";
};
/**
 * Utilidad para crear eventos del sistema
 */
export declare class EventFactory {
    /**
     * Crea un evento del kernel
     */
    static createKernelEvent(type: string, data?: any): KernelEvent;
    /**
     * Crea un evento de plugin
     */
    static createPluginEvent(type: string, pluginId: string, data?: any, target?: string): KernelEvent;
    /**
     * Crea un evento personalizado
     */
    static createCustomEvent(type: string, source: string, data?: any, target?: string): KernelEvent;
}
//# sourceMappingURL=event-bus.d.ts.map