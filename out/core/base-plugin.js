"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BasePlugin = void 0;
const interfaces_1 = require("./interfaces");
const event_bus_1 = require("./event-bus");
/**
 * Clase base abstracta para todos los plugins
 *
 * Los plugins concretos deben heredar de esta clase e implementar
 * los métodos abstractos: onActivate, onDeactivate, onDispose
 */
class BasePlugin {
    constructor(metadata) {
        this._state = interfaces_1.PluginState.INACTIVE;
        this._initialized = false;
        this.metadata = metadata;
    }
    /**
     * Estado actual del plugin
     */
    get state() {
        return this._state;
    }
    /**
     * Referencia al kernel (disponible después de initialize)
     */
    get kernel() {
        if (!this._kernel) {
            throw new Error(`Plugin '${this.metadata.id}' no ha sido inicializado`);
        }
        return this._kernel;
    }
    /**
     * Verifica si el plugin está inicializado
     */
    get isInitialized() {
        return this._initialized;
    }
    /**
     * Inicializa el plugin con referencia al kernel
     */
    async initialize(kernel) {
        if (this._initialized) {
            throw new Error(`Plugin '${this.metadata.id}' ya está inicializado`);
        }
        this._kernel = kernel;
        this._state = interfaces_1.PluginState.LOADING;
        try {
            this.log(interfaces_1.LogLevel.INFO, `Inicializando plugin: ${this.metadata.name}`, this.metadata.id);
            // Permitir que el plugin haga su inicialización personalizada
            await this.onInitialize();
            this._initialized = true;
            this._state = interfaces_1.PluginState.INACTIVE;
            this.log(interfaces_1.LogLevel.INFO, `Plugin inicializado exitosamente`, this.metadata.id);
        }
        catch (error) {
            this._state = interfaces_1.PluginState.ERROR;
            this.log(interfaces_1.LogLevel.ERROR, `Error inicializando plugin: ${error}`, this.metadata.id);
            throw error;
        }
    }
    /**
     * Activa el plugin
     */
    async activate() {
        if (!this._initialized) {
            throw new Error(`Plugin '${this.metadata.id}' debe ser inicializado antes de activar`);
        }
        if (this._state === interfaces_1.PluginState.ACTIVE) {
            this.log(interfaces_1.LogLevel.WARN, `Plugin ya está activo`, this.metadata.id);
            return;
        }
        this._state = interfaces_1.PluginState.LOADING;
        try {
            this.log(interfaces_1.LogLevel.INFO, `Activando plugin`, this.metadata.id);
            await this.onActivate();
            this._state = interfaces_1.PluginState.ACTIVE;
            // Emitir evento de activación
            await this.emitEvent('plugin.activated', { pluginId: this.metadata.id });
            this.log(interfaces_1.LogLevel.INFO, `Plugin activado exitosamente`, this.metadata.id);
        }
        catch (error) {
            this._state = interfaces_1.PluginState.ERROR;
            this.log(interfaces_1.LogLevel.ERROR, `Error activando plugin: ${error}`, this.metadata.id);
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
    async deactivate() {
        if (this._state !== interfaces_1.PluginState.ACTIVE) {
            this.log(interfaces_1.LogLevel.WARN, `Plugin no está activo, estado actual: ${this._state}`, this.metadata.id);
            return;
        }
        this._state = interfaces_1.PluginState.UNLOADING;
        try {
            this.log(interfaces_1.LogLevel.INFO, `Desactivando plugin`, this.metadata.id);
            await this.onDeactivate();
            this._state = interfaces_1.PluginState.INACTIVE;
            // Emitir evento de desactivación
            await this.emitEvent('plugin.deactivated', { pluginId: this.metadata.id });
            this.log(interfaces_1.LogLevel.INFO, `Plugin desactivado exitosamente`, this.metadata.id);
        }
        catch (error) {
            this._state = interfaces_1.PluginState.ERROR;
            this.log(interfaces_1.LogLevel.ERROR, `Error desactivando plugin: ${error}`, this.metadata.id);
            throw error;
        }
    }
    /**
     * Destruye el plugin y limpia recursos
     */
    async dispose() {
        try {
            this.log(interfaces_1.LogLevel.INFO, `Destruyendo plugin`, this.metadata.id);
            // Desactivar si está activo
            if (this._state === interfaces_1.PluginState.ACTIVE) {
                await this.deactivate();
            }
            await this.onDispose();
            this._state = interfaces_1.PluginState.INACTIVE;
            this._initialized = false;
            this._kernel = undefined;
            this.log(interfaces_1.LogLevel.INFO, `Plugin destruido exitosamente`, this.metadata.id);
        }
        catch (error) {
            this.log(interfaces_1.LogLevel.ERROR, `Error destruyendo plugin: ${error}`, this.metadata.id);
            throw error;
        }
    }
    /**
     * Maneja eventos del sistema (implementación por defecto)
     */
    async handleEvent(event) {
        // Implementación por defecto: no hace nada
        // Los plugins pueden sobrescribir este método si necesitan manejar eventos
    }
    /**
     * Proporciona información de estado del plugin
     */
    async getStatus() {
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
    async onInitialize() {
        // Implementación por defecto vacía
    }
    /**
     * Permite a los plugins agregar información de estado personalizada
     */
    async getCustomStatus() {
        return {};
    }
    // --- Métodos de utilidad para plugins ---
    /**
     * Registra un comando de VSCode
     */
    registerCommand(command, handler) {
        if (!this._kernel) {
            throw new Error(`No se puede registrar comando '${command}': plugin no inicializado`);
        }
        this.kernel.registerCommand(command, handler, this.metadata.id);
    }
    /**
     * Se suscribe a un evento del sistema
     */
    subscribeToEvent(eventType, handler) {
        if (!this._kernel) {
            throw new Error(`No se puede suscribir a evento '${eventType}': plugin no inicializado`);
        }
        this.kernel.subscribeToEvent(eventType, handler);
    }
    /**
     * Emite un evento al sistema
     */
    async emitEvent(type, data, target) {
        if (!this._kernel) {
            return; // Silenciosamente ignorar si no está inicializado
        }
        const event = event_bus_1.EventFactory.createPluginEvent(type, this.metadata.id, data, target);
        await this.kernel.emitEvent(event);
    }
    /**
     * Logging con el sistema de log del kernel
     */
    log(level, message, source) {
        if (!this._kernel) {
            console.log(`[${this.metadata.id}] ${message}`);
            return;
        }
        this.kernel.log(level, message, source || this.metadata.id);
    }
    /**
     * Obtiene la configuración de la extensión
     */
    getConfiguration() {
        return this.kernel.getConfiguration();
    }
    /**
     * Busca otros plugins por capacidad
     */
    getPluginsByCapability(capability) {
        return this.kernel.getPluginsByCapability(capability);
    }
    /**
     * Obtiene otro plugin por ID
     */
    getPlugin(pluginId) {
        return this.kernel.getPlugin(pluginId);
    }
}
exports.BasePlugin = BasePlugin;
//# sourceMappingURL=base-plugin.js.map