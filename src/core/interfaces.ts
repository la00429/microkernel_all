/**
 * Interfaces principales del Microkernel
 * 
 * Este archivo define la arquitectura fundamental del microkernel:
 * - IPlugin: Interfaz que deben implementar todos los plugins
 * - IKernel: Interfaz del núcleo del sistema
 * - IEventBus: Sistema de comunicación entre componentes
 * - PluginMetadata: Información descriptiva de cada plugin
 */

import * as vscode from 'vscode';

/**
 * Estados posibles de un plugin
 */
export enum PluginState {
    INACTIVE = 'inactive',      // Plugin no cargado
    LOADING = 'loading',        // Plugin en proceso de carga
    ACTIVE = 'active',          // Plugin cargado y funcionando
    ERROR = 'error',            // Plugin con error
    UNLOADING = 'unloading'     // Plugin en proceso de descarga
}

/**
 * Niveles de logging del sistema
 */
export enum LogLevel {
    DEBUG = 'debug',
    INFO = 'info',
    WARN = 'warn',
    ERROR = 'error'
}

/**
 * Metadata que describe un plugin
 */
export interface PluginMetadata {
    id: string;                 // Identificador único del plugin
    name: string;               // Nombre descriptivo
    version: string;            // Versión del plugin
    description: string;        // Descripción de funcionalidad
    author: string;             // Autor del plugin
    dependencies?: string[];    // Plugins de los que depende
    capabilities: string[];     // Capacidades que proporciona
}

/**
 * Evento del sistema
 */
export interface KernelEvent {
    type: string;               // Tipo de evento
    source: string;             // Origen del evento (plugin o kernel)
    target?: string;            // Destino específico (opcional)
    data?: any;                 // Datos del evento
    timestamp: number;          // Marca de tiempo
}

/**
 * Interfaz principal que deben implementar todos los plugins
 * 
 * Esta es la base del patrón microkernel: todos los plugins
 * implementan esta interfaz común para interactuar con el núcleo
 */
export interface IPlugin {
    /**
     * Metadata descriptiva del plugin
     */
    readonly metadata: PluginMetadata;

    /**
     * Estado actual del plugin
     */
    readonly state: PluginState;

    /**
     * Inicializa el plugin
     * @param kernel Referencia al núcleo del sistema
     */
    initialize(kernel: IKernel): Promise<void>;

    /**
     * Activa el plugin (lo pone en funcionamiento)
     */
    activate(): Promise<void>;

    /**
     * Desactiva el plugin (detiene su funcionamiento)
     */
    deactivate(): Promise<void>;

    /**
     * Destruye el plugin (limpia recursos)
     */
    dispose(): Promise<void>;

    /**
     * Maneja eventos del sistema
     * @param event Evento recibido
     */
    handleEvent?(event: KernelEvent): Promise<void>;

    /**
     * Proporciona información de estado del plugin
     */
    getStatus(): Promise<{ [key: string]: any }>;
}

/**
 * Interfaz del núcleo del microkernel
 * 
 * El kernel es el componente central que:
 * - Gestiona el ciclo de vida de los plugins
 * - Proporciona servicios básicos
 * - Facilita la comunicación entre plugins
 */
export interface IKernel {
    /**
     * Registra un plugin en el sistema
     * @param plugin Plugin a registrar
     */
    registerPlugin(plugin: IPlugin): Promise<void>;

    /**
     * Desregistra un plugin del sistema
     * @param pluginId ID del plugin a desregistrar
     */
    unregisterPlugin(pluginId: string): Promise<void>;

    /**
     * Obtiene un plugin por su ID
     * @param pluginId ID del plugin
     */
    getPlugin(pluginId: string): IPlugin | undefined;

    /**
     * Obtiene todos los plugins registrados
     */
    getAllPlugins(): Map<string, IPlugin>;

    /**
     * Obtiene plugins por capacidad
     * @param capability Capacidad requerida
     */
    getPluginsByCapability(capability: string): IPlugin[];

    /**
     * Emite un evento en el sistema
     * @param event Evento a emitir
     */
    emitEvent(event: KernelEvent): Promise<void>;

    /**
     * Se suscribe a eventos de un tipo específico
     * @param eventType Tipo de evento
     * @param handler Manejador del evento
     */
    subscribeToEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;

    /**
     * Se desuscribe de eventos
     * @param eventType Tipo de evento
     * @param handler Manejador a desuscribir
     */
    unsubscribeFromEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;

    /**
     * Registra un comando de VSCode
     * @param command Comando a registrar
     * @param handler Manejador del comando
     * @param pluginId ID del plugin que registra el comando
     */
    registerCommand(command: string, handler: (...args: any[]) => any, pluginId: string): vscode.Disposable;

    /**
     * Sistema de logging
     * @param level Nivel del log
     * @param message Mensaje
     * @param source Origen del log
     */
    log(level: LogLevel, message: string, source: string): void;

    /**
     * Obtiene la configuración de la extensión
     */
    getConfiguration(): vscode.WorkspaceConfiguration;

    /**
     * Obtiene el contexto de la extensión de VSCode
     */
    getExtensionContext(): vscode.ExtensionContext;
}

/**
 * Bus de eventos para comunicación entre componentes
 */
export interface IEventBus {
    /**
     * Emite un evento
     */
    emit(event: KernelEvent): Promise<void>;

    /**
     * Se suscribe a eventos
     */
    subscribe(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;

    /**
     * Se desuscribe de eventos
     */
    unsubscribe(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;

    /**
     * Limpia todas las suscripciones
     */
    clear(): void;
} 