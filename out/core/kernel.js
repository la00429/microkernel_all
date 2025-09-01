"use strict";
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
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Kernel = void 0;
const vscode = __importStar(require("vscode"));
const interfaces_1 = require("./interfaces");
const event_bus_1 = require("./event-bus");
/**
 * Implementación del núcleo del microkernel
 */
class Kernel {
    constructor(context) {
        this.plugins = new Map();
        this.commandDisposables = new Map();
        this.logLevel = interfaces_1.LogLevel.INFO;
        this.extensionContext = context;
        this.outputChannel = vscode.window.createOutputChannel('Microkernel');
        // Inicializar el bus de eventos con el logger del kernel
        this.eventBus = new event_bus_1.EventBus((level, message, source) => {
            this.log(level, message, source);
        });
        // Configurar el nivel de logging desde la configuración de VSCode
        this.updateLogLevel();
        // Escuchar cambios de configuración
        vscode.workspace.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('microkernel.logLevel')) {
                this.updateLogLevel();
            }
        });
        this.log(interfaces_1.LogLevel.INFO, 'Kernel del microkernel inicializado', 'Kernel');
    }
    /**
     * Registra un plugin en el sistema
     */
    async registerPlugin(plugin) {
        const pluginId = plugin.metadata.id;
        if (this.plugins.has(pluginId)) {
            throw new Error(`Plugin con ID '${pluginId}' ya está registrado`);
        }
        this.log(interfaces_1.LogLevel.INFO, `Registrando plugin: ${pluginId} (${plugin.metadata.name})`, 'Kernel');
        try {
            // Verificar dependencias
            await this.checkDependencies(plugin);
            // Registrar el plugin
            this.plugins.set(pluginId, plugin);
            // Inicializar el plugin
            await plugin.initialize(this);
            // Emitir evento de registro
            await this.emitEvent(event_bus_1.EventFactory.createKernelEvent(event_bus_1.SystemEvents.PLUGIN_REGISTERED, { pluginId, metadata: plugin.metadata }));
            this.log(interfaces_1.LogLevel.INFO, `Plugin '${pluginId}' registrado exitosamente`, 'Kernel');
        }
        catch (error) {
            this.log(interfaces_1.LogLevel.ERROR, `Error registrando plugin '${pluginId}': ${error}`, 'Kernel');
            // Limpiar si el registro falló
            this.plugins.delete(pluginId);
            throw error;
        }
    }
    /**
     * Desregistra un plugin del sistema
     */
    async unregisterPlugin(pluginId) {
        const plugin = this.plugins.get(pluginId);
        if (!plugin) {
            this.log(interfaces_1.LogLevel.WARN, `Intento de desregistrar plugin inexistente: ${pluginId}`, 'Kernel');
            return;
        }
        this.log(interfaces_1.LogLevel.INFO, `Desregistrando plugin: ${pluginId}`, 'Kernel');
        try {
            // Desactivar el plugin si está activo
            if (plugin.state === interfaces_1.PluginState.ACTIVE) {
                await plugin.deactivate();
            }
            // Limpiar recursos del plugin
            await plugin.dispose();
            // Limpiar comandos registrados por el plugin
            this.cleanupPluginCommands(pluginId);
            // Remover del registro
            this.plugins.delete(pluginId);
            // Emitir evento de desregistro
            await this.emitEvent(event_bus_1.EventFactory.createKernelEvent(event_bus_1.SystemEvents.PLUGIN_UNREGISTERED, { pluginId }));
            this.log(interfaces_1.LogLevel.INFO, `Plugin '${pluginId}' desregistrado exitosamente`, 'Kernel');
        }
        catch (error) {
            this.log(interfaces_1.LogLevel.ERROR, `Error desregistrando plugin '${pluginId}': ${error}`, 'Kernel');
            throw error;
        }
    }
    /**
     * Obtiene un plugin por su ID
     */
    getPlugin(pluginId) {
        return this.plugins.get(pluginId);
    }
    /**
     * Obtiene todos los plugins registrados
     */
    getAllPlugins() {
        return new Map(this.plugins);
    }
    /**
     * Obtiene plugins que proporcionan una capacidad específica
     */
    getPluginsByCapability(capability) {
        return Array.from(this.plugins.values()).filter(plugin => plugin.metadata.capabilities.includes(capability));
    }
    /**
     * Emite un evento en el sistema
     */
    async emitEvent(event) {
        await this.eventBus.emit(event);
    }
    /**
     * Se suscribe a eventos de un tipo específico
     */
    subscribeToEvent(eventType, handler) {
        this.eventBus.subscribe(eventType, handler);
    }
    /**
     * Se desuscribe de eventos
     */
    unsubscribeFromEvent(eventType, handler) {
        this.eventBus.unsubscribe(eventType, handler);
    }
    /**
     * Registra un comando de VSCode
     */
    registerCommand(command, handler, pluginId) {
        const disposable = vscode.commands.registerCommand(command, handler);
        // Mantener registro de comandos por plugin para limpieza
        if (!this.commandDisposables.has(pluginId)) {
            this.commandDisposables.set(pluginId, []);
        }
        this.commandDisposables.get(pluginId).push(disposable);
        this.log(interfaces_1.LogLevel.DEBUG, `Comando '${command}' registrado por plugin '${pluginId}'`, 'Kernel');
        return disposable;
    }
    /**
     * Sistema de logging
     */
    log(level, message, source) {
        // Filtrar por nivel de log configurado
        if (!this.shouldLog(level)) {
            return;
        }
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${level.toUpperCase()}] [${source}] ${message}`;
        // Log a la consola de salida
        this.outputChannel.appendLine(logMessage);
        // Log a la consola de desarrollo (solo en modo debug)
        if (level === interfaces_1.LogLevel.DEBUG) {
            console.debug(logMessage);
        }
        else if (level === interfaces_1.LogLevel.ERROR) {
            console.error(logMessage);
        }
        else if (level === interfaces_1.LogLevel.WARN) {
            console.warn(logMessage);
        }
        else {
            console.log(logMessage);
        }
    }
    /**
     * Obtiene la configuración de la extensión
     */
    getConfiguration() {
        return vscode.workspace.getConfiguration('microkernel');
    }
    /**
     * Obtiene el contexto de la extensión de VSCode
     */
    getExtensionContext() {
        return this.extensionContext;
    }
    /**
     * Inicia el kernel
     */
    async start() {
        this.log(interfaces_1.LogLevel.INFO, 'Iniciando kernel del microkernel', 'Kernel');
        // Emitir evento de inicio
        await this.emitEvent(event_bus_1.EventFactory.createKernelEvent(event_bus_1.SystemEvents.KERNEL_STARTED));
        // Auto-cargar plugins si está configurado
        const config = this.getConfiguration();
        if (config.get('autoLoadPlugins', true)) {
            await this.autoLoadPlugins();
        }
        this.log(interfaces_1.LogLevel.INFO, 'Kernel iniciado exitosamente', 'Kernel');
    }
    /**
     * Detiene el kernel
     */
    async stop() {
        this.log(interfaces_1.LogLevel.INFO, 'Deteniendo kernel del microkernel', 'Kernel');
        // Desregistrar todos los plugins
        const pluginIds = Array.from(this.plugins.keys());
        for (const pluginId of pluginIds) {
            try {
                await this.unregisterPlugin(pluginId);
            }
            catch (error) {
                this.log(interfaces_1.LogLevel.ERROR, `Error deteniendo plugin '${pluginId}': ${error}`, 'Kernel');
            }
        }
        // Limpiar el bus de eventos
        this.eventBus.clear();
        // Emitir evento de parada
        await this.emitEvent(event_bus_1.EventFactory.createKernelEvent(event_bus_1.SystemEvents.KERNEL_STOPPED));
        this.log(interfaces_1.LogLevel.INFO, 'Kernel detenido', 'Kernel');
    }
    /**
     * Obtiene estadísticas del kernel
     */
    getStats() {
        return {
            pluginsCount: this.plugins.size,
            pluginsByState: this.getPluginsByState(),
            eventBusStats: this.eventBus.getStats(),
            commandsCount: Array.from(this.commandDisposables.values())
                .reduce((sum, disposables) => sum + disposables.length, 0)
        };
    }
    // --- Métodos privados ---
    async checkDependencies(plugin) {
        if (!plugin.metadata.dependencies) {
            return;
        }
        for (const dependencyId of plugin.metadata.dependencies) {
            const dependency = this.plugins.get(dependencyId);
            if (!dependency) {
                throw new Error(`Plugin '${plugin.metadata.id}' requiere dependencia '${dependencyId}' que no está registrada`);
            }
            if (dependency.state !== interfaces_1.PluginState.ACTIVE) {
                this.log(interfaces_1.LogLevel.INFO, `Activando dependencia '${dependencyId}' para plugin '${plugin.metadata.id}'`, 'Kernel');
                await dependency.activate();
            }
        }
    }
    async autoLoadPlugins() {
        // En una implementación real, esto cargaría plugins desde el disco
        // Por ahora es un placeholder para la demostración
        this.log(interfaces_1.LogLevel.INFO, 'Auto-carga de plugins habilitada', 'Kernel');
    }
    cleanupPluginCommands(pluginId) {
        const disposables = this.commandDisposables.get(pluginId);
        if (disposables) {
            disposables.forEach(disposable => disposable.dispose());
            this.commandDisposables.delete(pluginId);
            this.log(interfaces_1.LogLevel.DEBUG, `Limpiados ${disposables.length} comando(s) del plugin '${pluginId}'`, 'Kernel');
        }
    }
    updateLogLevel() {
        const config = this.getConfiguration();
        const levelString = config.get('logLevel', 'info');
        this.logLevel = interfaces_1.LogLevel[levelString.toUpperCase()] || interfaces_1.LogLevel.INFO;
        this.log(interfaces_1.LogLevel.INFO, `Nivel de logging actualizado a: ${this.logLevel}`, 'Kernel');
    }
    shouldLog(level) {
        const levels = [interfaces_1.LogLevel.DEBUG, interfaces_1.LogLevel.INFO, interfaces_1.LogLevel.WARN, interfaces_1.LogLevel.ERROR];
        const currentLevelIndex = levels.indexOf(this.logLevel);
        const messageLevelIndex = levels.indexOf(level);
        return messageLevelIndex >= currentLevelIndex;
    }
    getPluginsByState() {
        const stateCount = {};
        for (const plugin of this.plugins.values()) {
            const state = plugin.state;
            stateCount[state] = (stateCount[state] || 0) + 1;
        }
        return stateCount;
    }
}
exports.Kernel = Kernel;
//# sourceMappingURL=kernel.js.map