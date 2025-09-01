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
export class EventBus implements IEventBus {
    private eventHandlers: Map<string, Set<(event: KernelEvent) => Promise<void>>> = new Map();
    private logger?: (level: LogLevel, message: string, source: string) => void;

    constructor(logger?: (level: LogLevel, message: string, source: string) => void) {
        this.logger = logger;
    }

    /**
     * Emite un evento a todos los suscriptores
     * 
     * @param event El evento a emitir
     */
    async emit(event: KernelEvent): Promise<void> {
        const handlers = this.eventHandlers.get(event.type);
        
        if (!handlers || handlers.size === 0) {
            this.log(LogLevel.DEBUG, `No hay suscriptores para el evento: ${event.type}`, 'EventBus');
            return;
        }

        this.log(LogLevel.DEBUG, `Emitiendo evento '${event.type}' a ${handlers.size} suscriptor(es)`, 'EventBus');

        // Ejecutar todos los handlers en paralelo
        const promises = Array.from(handlers).map(async (handler) => {
            try {
                await handler(event);
            } catch (error) {
                this.log(
                    LogLevel.ERROR,
                    `Error en handler del evento '${event.type}': ${error}`,
                    'EventBus'
                );
            }
        });

        await Promise.allSettled(promises);
    }

    /**
     * Suscribe un handler a un tipo de evento
     * 
     * @param eventType Tipo de evento al que suscribirse
     * @param handler Función que manejará el evento
     */
    subscribe(eventType: string, handler: (event: KernelEvent) => Promise<void>): void {
        if (!this.eventHandlers.has(eventType)) {
            this.eventHandlers.set(eventType, new Set());
        }

        this.eventHandlers.get(eventType)!.add(handler);
        
        this.log(
            LogLevel.DEBUG,
            `Nuevo suscriptor para evento '${eventType}'. Total: ${this.eventHandlers.get(eventType)!.size}`,
            'EventBus'
        );
    }

    /**
     * Desuscribe un handler de un tipo de evento
     * 
     * @param eventType Tipo de evento
     * @param handler Handler a desuscribir
     */
    unsubscribe(eventType: string, handler: (event: KernelEvent) => Promise<void>): void {
        const handlers = this.eventHandlers.get(eventType);
        
        if (handlers) {
            const removed = handlers.delete(handler);
            
            if (removed) {
                this.log(
                    LogLevel.DEBUG,
                    `Suscriptor removido del evento '${eventType}'. Restantes: ${handlers.size}`,
                    'EventBus'
                );
            }

            // Limpia el conjunto si está vacío
            if (handlers.size === 0) {
                this.eventHandlers.delete(eventType);
            }
        }
    }

    /**
     * Limpia todas las suscripciones
     */
    clear(): void {
        const totalHandlers = Array.from(this.eventHandlers.values())
            .reduce((sum, handlers) => sum + handlers.size, 0);
        
        this.eventHandlers.clear();
        
        this.log(
            LogLevel.INFO,
            `EventBus limpiado. Se removieron ${totalHandlers} suscripciones`,
            'EventBus'
        );
    }

    /**
     * Obtiene estadísticas del bus de eventos
     */
    getStats(): { [eventType: string]: number } {
        const stats: { [eventType: string]: number } = {};
        
        for (const [eventType, handlers] of this.eventHandlers) {
            stats[eventType] = handlers.size;
        }
        
        return stats;
    }

    /**
     * Obtiene la lista de tipos de eventos con suscriptores
     */
    getEventTypes(): string[] {
        return Array.from(this.eventHandlers.keys());
    }

    /**
     * Verifica si hay suscriptores para un tipo de evento
     */
    hasSubscribers(eventType: string): boolean {
        const handlers = this.eventHandlers.get(eventType);
        return handlers !== undefined && handlers.size > 0;
    }

    private log(level: LogLevel, message: string, source: string): void {
        if (this.logger) {
            this.logger(level, message, source);
        }
    }
}

/**
 * Eventos predefinidos del sistema
 */
export const SystemEvents = {
    // Eventos del kernel
    KERNEL_STARTED: 'kernel.started',
    KERNEL_STOPPED: 'kernel.stopped',
    
    // Eventos de plugins
    PLUGIN_REGISTERED: 'plugin.registered',
    PLUGIN_UNREGISTERED: 'plugin.unregistered',
    PLUGIN_ACTIVATED: 'plugin.activated',
    PLUGIN_DEACTIVATED: 'plugin.deactivated',
    PLUGIN_ERROR: 'plugin.error',
    
    // Eventos de configuración
    CONFIG_CHANGED: 'config.changed',
    
    // Eventos personalizados (los plugins pueden crear sus propios eventos)
    CUSTOM: 'custom'
} as const;

/**
 * Utilidad para crear eventos del sistema
 */
export class EventFactory {
    /**
     * Crea un evento del kernel
     */
    static createKernelEvent(type: string, data?: any): KernelEvent {
        return {
            type,
            source: 'kernel',
            data,
            timestamp: Date.now()
        };
    }

    /**
     * Crea un evento de plugin
     */
    static createPluginEvent(type: string, pluginId: string, data?: any, target?: string): KernelEvent {
        return {
            type,
            source: pluginId,
            target,
            data,
            timestamp: Date.now()
        };
    }

    /**
     * Crea un evento personalizado
     */
    static createCustomEvent(type: string, source: string, data?: any, target?: string): KernelEvent {
        return {
            type,
            source,
            target,
            data,
            timestamp: Date.now()
        };
    }
} 