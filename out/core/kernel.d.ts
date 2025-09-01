/**
 * Núcleo del Microkernel
 *
 * Este es el corazón del sistema microkernel. Sus responsabilidades principales son:
 *
 * 1. Gestión del ciclo de vida de plugins:
 *    - Registro/desregistro
 *    - Carga/descarga
 *    - Resolución de dependencias
 *
 * 2. Servicios centrales:
 *    - Sistema de eventos
 *    - Logging
 *    - Configuración
 *    - Comandos de VSCode
 *
 * 3. Coordinación entre plugins:
 *    - Comunicación via eventos
 *    - Descubrimiento de capacidades
 *    - Manejo de errores
 */
import * as vscode from 'vscode';
import { IKernel, IPlugin, KernelEvent, LogLevel } from './interfaces';
/**
 * Implementación del núcleo del microkernel
 */
export declare class Kernel implements IKernel {
    private plugins;
    private eventBus;
    private commandDisposables;
    private extensionContext;
    private outputChannel;
    private logLevel;
    constructor(context: vscode.ExtensionContext);
    /**
     * Registra un plugin en el sistema
     */
    registerPlugin(plugin: IPlugin): Promise<void>;
    /**
     * Desregistra un plugin del sistema
     */
    unregisterPlugin(pluginId: string): Promise<void>;
    /**
     * Obtiene un plugin por su ID
     */
    getPlugin(pluginId: string): IPlugin | undefined;
    /**
     * Obtiene todos los plugins registrados
     */
    getAllPlugins(): Map<string, IPlugin>;
    /**
     * Obtiene plugins que proporcionan una capacidad específica
     */
    getPluginsByCapability(capability: string): IPlugin[];
    /**
     * Emite un evento en el sistema
     */
    emitEvent(event: KernelEvent): Promise<void>;
    /**
     * Se suscribe a eventos de un tipo específico
     */
    subscribeToEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;
    /**
     * Se desuscribe de eventos
     */
    unsubscribeFromEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;
    /**
     * Registra un comando de VSCode
     */
    registerCommand(command: string, handler: (...args: any[]) => any, pluginId: string): vscode.Disposable;
    /**
     * Sistema de logging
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
    /**
     * Inicia el kernel
     */
    start(): Promise<void>;
    /**
     * Detiene el kernel
     */
    stop(): Promise<void>;
    /**
     * Obtiene estadísticas del kernel
     */
    getStats(): any;
    private checkDependencies;
    private autoLoadPlugins;
    private cleanupPluginCommands;
    private updateLogLevel;
    private shouldLog;
    private getPluginsByState;
}
//# sourceMappingURL=kernel.d.ts.map