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

import { IPlugin, IKernel, PluginMetadata, PluginState, KernelEvent, LogLevel } from './interfaces';
import { EventFactory } from './event-bus';

/**
 * Clase base abstracta para todos los plugins
 * 
 * Los plugins concretos deben heredar de esta clase e implementar
 * los métodos abstractos: onActivate, onDeactivate, onDispose
 */
export abstract class BasePlugin implements IPlugin {
    public readonly metadata: PluginMetadata;
    
    private _state: PluginState = PluginState.INACTIVE;
    private _kernel?: IKernel;
    private _initialized: boolean = false;

    constructor(metadata: PluginMetadata) {
        this.metadata = metadata;
    }

    /**
     * Estado actual del plugin
     */
    get state(): PluginState {
        return this._state;
    }

    /**
     * Referencia al kernel (disponible después de initialize)
     */
    protected get kernel(): IKernel {
        if (!this._kernel) {
            throw new Error(`Plugin '${this.metadata.id}' no ha sido inicializado`);
        }
        return this._kernel;
    }

    /**
     * Verifica si el plugin está inicializado
     */
    get isInitialized(): boolean {
        return this._initialized;
    }

    /**
     * Inicializa el plugin con referencia al kernel
     */
    async initialize(kernel: IKernel): Promise<void> {
        if (this._initialized) {
            throw new Error(`Plugin '${this.metadata.id}' ya está inicializado`);
        }

        this._kernel = kernel;
        this._state = PluginState.LOADING;

        try {
            this.log(LogLevel.INFO, `Inicializando plugin: ${this.metadata.name}`, this.metadata.id);
            
            // Permitir que el plugin haga su inicialización personalizada
            await this.onInitialize();
            
            this._initialized = true;
            this._state = PluginState.INACTIVE;
            
            this.log(LogLevel.INFO, `Plugin inicializado exitosamente`, this.metadata.id);
            
        } catch (error) {
            this._state = PluginState.ERROR;
            this.log(LogLevel.ERROR, `Error inicializando plugin: ${error}`, this.metadata.id);
            throw error;
        }
    }

    /**
     * Activa el plugin
     */
    async activate(): Promise<void> {
        if (!this._initialized) {
            throw new Error(`Plugin '${this.metadata.id}' debe ser inicializado antes de activar`);
        }

        if (this._state === PluginState.ACTIVE) {
            this.log(LogLevel.WARN, `Plugin ya está activo`, this.metadata.id);
            return;
        }

        this._state = PluginState.LOADING;

        try {
            this.log(LogLevel.INFO, `Activando plugin`, this.metadata.id);
            
            await this.onActivate();
            
            this._state = PluginState.ACTIVE;
            
            // Emitir evento de activación
            await this.emitEvent('plugin.activated', { pluginId: this.metadata.id });
            
            this.log(LogLevel.INFO, `Plugin activado exitosamente`, this.metadata.id);
            
        } catch (error) {
            this._state = PluginState.ERROR;
            this.log(LogLevel.ERROR, `Error activando plugin: ${error}`, this.metadata.id);
            
            // Emitir evento de error
            await this.emitEvent('plugin.error', { 
                pluginId: this.metadata.id, 
                error: error instanceof Error ? error.message : String(error) 
            });
            
            throw error;
        }
    }

    /**
     * Desactiva el plugin
     */
    async deactivate(): Promise<void> {
        if (this._state !== PluginState.ACTIVE) {
            this.log(LogLevel.WARN, `Plugin no está activo, estado actual: ${this._state}`, this.metadata.id);
            return;
        }

        this._state = PluginState.UNLOADING;

        try {
            this.log(LogLevel.INFO, `Desactivando plugin`, this.metadata.id);
            
            await this.onDeactivate();
            
            this._state = PluginState.INACTIVE;
            
            // Emitir evento de desactivación
            await this.emitEvent('plugin.deactivated', { pluginId: this.metadata.id });
            
            this.log(LogLevel.INFO, `Plugin desactivado exitosamente`, this.metadata.id);
            
        } catch (error) {
            this._state = PluginState.ERROR;
            this.log(LogLevel.ERROR, `Error desactivando plugin: ${error}`, this.metadata.id);
            throw error;
        }
    }

    /**
     * Destruye el plugin y limpia recursos
     */
    async dispose(): Promise<void> {
        try {
            this.log(LogLevel.INFO, `Destruyendo plugin`, this.metadata.id);
            
            // Desactivar si está activo
            if (this._state === PluginState.ACTIVE) {
                await this.deactivate();
            }
            
            await this.onDispose();
            
            this._state = PluginState.INACTIVE;
            this._initialized = false;
            this._kernel = undefined;
            
            this.log(LogLevel.INFO, `Plugin destruido exitosamente`, this.metadata.id);
            
        } catch (error) {
            this.log(LogLevel.ERROR, `Error destruyendo plugin: ${error}`, this.metadata.id);
            throw error;
        }
    }

    /**
     * Maneja eventos del sistema (implementación por defecto)
     */
    async handleEvent(event: KernelEvent): Promise<void> {
        // Implementación por defecto: no hace nada
        // Los plugins pueden sobrescribir este método si necesitan manejar eventos
    }

    /**
     * Proporciona información de estado del plugin
     */
    async getStatus(): Promise<{ [key: string]: any }> {
        const baseStatus = {
            id: this.metadata.id,
            name: this.metadata.name,
            version: this.metadata.version,
            state: this._state,
            initialized: this._initialized,
            capabilities: this.metadata.capabilities
        };

        // Permitir que plugins agreguen información de estado personalizada
        const customStatus = await this.getCustomStatus();
        
        return { ...baseStatus, ...customStatus };
    }

    // --- Métodos abstractos que deben implementar los plugins concretos ---

    /**
     * Método llamado durante la inicialización del plugin
     * Los plugins pueden usarlo para configuración inicial
     */
    protected async onInitialize(): Promise<void> {
        // Implementación por defecto vacía
    }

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
    protected async getCustomStatus(): Promise<{ [key: string]: any }> {
        return {};
    }

    // --- Métodos de utilidad para plugins ---

    /**
     * Registra un comando de VSCode
     */
    protected registerCommand(command: string, handler: (...args: any[]) => any): void {
        if (!this._kernel) {
            throw new Error(`No se puede registrar comando '${command}': plugin no inicializado`);
        }
        
        this.kernel.registerCommand(command, handler, this.metadata.id);
    }

    /**
     * Se suscribe a un evento del sistema
     */
    protected subscribeToEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void {
        if (!this._kernel) {
            throw new Error(`No se puede suscribir a evento '${eventType}': plugin no inicializado`);
        }
        
        this.kernel.subscribeToEvent(eventType, handler);
    }

    /**
     * Emite un evento al sistema
     */
    protected async emitEvent(type: string, data?: any, target?: string): Promise<void> {
        if (!this._kernel) {
            return; // Silenciosamente ignorar si no está inicializado
        }
        
        const event = EventFactory.createPluginEvent(type, this.metadata.id, data, target);
        await this.kernel.emitEvent(event);
    }

    /**
     * Logging con el sistema de log del kernel
     */
    protected log(level: LogLevel, message: string, source?: string): void {
        if (!this._kernel) {
            console.log(`[${this.metadata.id}] ${message}`);
            return;
        }
        
        this.kernel.log(level, message, source || this.metadata.id);
    }

    /**
     * Obtiene la configuración de la extensión
     */
    protected getConfiguration() {
        return this.kernel.getConfiguration();
    }

    /**
     * Busca otros plugins por capacidad
     */
    protected getPluginsByCapability(capability: string): IPlugin[] {
        return this.kernel.getPluginsByCapability(capability);
    }

    /**
     * Obtiene otro plugin por ID
     */
    protected getPlugin(pluginId: string): IPlugin | undefined {
        return this.kernel.getPlugin(pluginId);
    }
} 