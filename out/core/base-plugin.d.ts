/**
 * Clase Base para Plugins
 *
 * Esta clase proporciona una implementación base para plugins del microkernel,
 * simplificando el desarrollo de plugins concretos al manejar:
 *
 * - Gestión de estado del plugin
 * - Implementación básica del ciclo de vida
 * - Utilidades para logging y eventos
 * - Manejo de errores estándar
 */
/// <reference types="vscode" />
import { IPlugin, IKernel, PluginMetadata, PluginState, KernelEvent, LogLevel } from './interfaces';
/**
 * Clase base abstracta para todos los plugins
 *
 * Los plugins concretos deben heredar de esta clase e implementar
 * los métodos abstractos: onActivate, onDeactivate, onDispose
 */
export declare abstract class BasePlugin implements IPlugin {
    readonly metadata: PluginMetadata;
    private _state;
    private _kernel?;
    private _initialized;
    constructor(metadata: PluginMetadata);
    /**
     * Estado actual del plugin
     */
    get state(): PluginState;
    /**
     * Referencia al kernel (disponible después de initialize)
     */
    protected get kernel(): IKernel;
    /**
     * Verifica si el plugin está inicializado
     */
    get isInitialized(): boolean;
    /**
     * Inicializa el plugin con referencia al kernel
     */
    initialize(kernel: IKernel): Promise<void>;
    /**
     * Activa el plugin
     */
    activate(): Promise<void>;
    /**
     * Desactiva el plugin
     */
    deactivate(): Promise<void>;
    /**
     * Destruye el plugin y limpia recursos
     */
    dispose(): Promise<void>;
    /**
     * Maneja eventos del sistema (implementación por defecto)
     */
    handleEvent(event: KernelEvent): Promise<void>;
    /**
     * Proporciona información de estado del plugin
     */
    getStatus(): Promise<{
        [key: string]: any;
    }>;
    /**
     * Método llamado durante la inicialización del plugin
     * Los plugins pueden usarlo para configuración inicial
     */
    protected onInitialize(): Promise<void>;
    /**
     * Método llamado cuando el plugin se activa
     * Los plugins deben implementar su lógica de activación aquí
     */
    protected abstract onActivate(): Promise<void>;
    /**
     * Método llamado cuando el plugin se desactiva
     * Los plugins deben limpiar recursos temporales aquí
     */
    protected abstract onDeactivate(): Promise<void>;
    /**
     * Método llamado cuando el plugin se destruye
     * Los plugins deben limpiar todos los recursos aquí
     */
    protected abstract onDispose(): Promise<void>;
    /**
     * Permite a los plugins agregar información de estado personalizada
     */
    protected getCustomStatus(): Promise<{
        [key: string]: any;
    }>;
    /**
     * Registra un comando de VSCode
     */
    protected registerCommand(command: string, handler: (...args: any[]) => any): void;
    /**
     * Se suscribe a un evento del sistema
     */
    protected subscribeToEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void;
    /**
     * Emite un evento al sistema
     */
    protected emitEvent(type: string, data?: any, target?: string): Promise<void>;
    /**
     * Logging con el sistema de log del kernel
     */
    protected log(level: LogLevel, message: string, source?: string): void;
    /**
     * Obtiene la configuración de la extensión
     */
    protected getConfiguration(): import("vscode").WorkspaceConfiguration;
    /**
     * Busca otros plugins por capacidad
     */
    protected getPluginsByCapability(capability: string): IPlugin[];
    /**
     * Obtiene otro plugin por ID
     */
    protected getPlugin(pluginId: string): IPlugin | undefined;
}
//# sourceMappingURL=base-plugin.d.ts.map