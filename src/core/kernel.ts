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
import { IKernel, IPlugin, KernelEvent, LogLevel, PluginState } from './interfaces';
import { EventBus, SystemEvents, EventFactory } from './event-bus';

/**
 * Implementación del núcleo del microkernel
 */
export class Kernel implements IKernel {
    private plugins: Map<string, IPlugin> = new Map();
    private eventBus: EventBus;
    private commandDisposables: Map<string, vscode.Disposable[]> = new Map();
    private extensionContext: vscode.ExtensionContext;
    private outputChannel: vscode.OutputChannel;
    private logLevel: LogLevel = LogLevel.INFO;

    constructor(context: vscode.ExtensionContext) {
        this.extensionContext = context;
        this.outputChannel = vscode.window.createOutputChannel('Microkernel');
        
        // Inicializar el bus de eventos con el logger del kernel
        this.eventBus = new EventBus((level, message, source) => {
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

        this.log(LogLevel.INFO, 'Kernel del microkernel inicializado', 'Kernel');
    }

    /**
     * Registra un plugin en el sistema
     */
    async registerPlugin(plugin: IPlugin): Promise<void> {
        const pluginId = plugin.metadata.id;

        if (this.plugins.has(pluginId)) {
            throw new Error(`Plugin con ID '${pluginId}' ya está registrado`);
        }

        this.log(LogLevel.INFO, `Registrando plugin: ${pluginId} (${plugin.metadata.name})`, 'Kernel');

        try {
            // Verificar dependencias
            await this.checkDependencies(plugin);

            // Registrar el plugin
            this.plugins.set(pluginId, plugin);

            // Inicializar el plugin
            await plugin.initialize(this);

            // Emitir evento de registro
            await this.emitEvent(EventFactory.createKernelEvent(
                SystemEvents.PLUGIN_REGISTERED,
                { pluginId, metadata: plugin.metadata }
            ));

            this.log(LogLevel.INFO, `Plugin '${pluginId}' registrado exitosamente`, 'Kernel');

        } catch (error) {
            this.log(LogLevel.ERROR, `Error registrando plugin '${pluginId}': ${error}`, 'Kernel');
            
            // Limpiar si el registro falló
            this.plugins.delete(pluginId);
            throw error;
        }
    }

    /**
     * Desregistra un plugin del sistema
     */
    async unregisterPlugin(pluginId: string): Promise<void> {
        const plugin = this.plugins.get(pluginId);
        
        if (!plugin) {
            this.log(LogLevel.WARN, `Intento de desregistrar plugin inexistente: ${pluginId}`, 'Kernel');
            return;
        }

        this.log(LogLevel.INFO, `Desregistrando plugin: ${pluginId}`, 'Kernel');

        try {
            // Desactivar el plugin si está activo
            if (plugin.state === PluginState.ACTIVE) {
                await plugin.deactivate();
            }

            // Limpiar recursos del plugin
            await plugin.dispose();

            // Limpiar comandos registrados por el plugin
            this.cleanupPluginCommands(pluginId);

            // Remover del registro
            this.plugins.delete(pluginId);

            // Emitir evento de desregistro
            await this.emitEvent(EventFactory.createKernelEvent(
                SystemEvents.PLUGIN_UNREGISTERED,
                { pluginId }
            ));

            this.log(LogLevel.INFO, `Plugin '${pluginId}' desregistrado exitosamente`, 'Kernel');

        } catch (error) {
            this.log(LogLevel.ERROR, `Error desregistrando plugin '${pluginId}': ${error}`, 'Kernel');
            throw error;
        }
    }

    /**
     * Obtiene un plugin por su ID
     */
    getPlugin(pluginId: string): IPlugin | undefined {
        return this.plugins.get(pluginId);
    }

    /**
     * Obtiene todos los plugins registrados
     */
    getAllPlugins(): Map<string, IPlugin> {
        return new Map(this.plugins);
    }

    /**
     * Obtiene plugins que proporcionan una capacidad específica
     */
    getPluginsByCapability(capability: string): IPlugin[] {
        return Array.from(this.plugins.values()).filter(
            plugin => plugin.metadata.capabilities.includes(capability)
        );
    }

    /**
     * Emite un evento en el sistema
     */
    async emitEvent(event: KernelEvent): Promise<void> {
        await this.eventBus.emit(event);
    }

    /**
     * Se suscribe a eventos de un tipo específico
     */
    subscribeToEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void {
        this.eventBus.subscribe(eventType, handler);
    }

    /**
     * Se desuscribe de eventos
     */
    unsubscribeFromEvent(eventType: string, handler: (event: KernelEvent) => Promise<void>): void {
        this.eventBus.unsubscribe(eventType, handler);
    }

    /**
     * Registra un comando de VSCode
     */
    registerCommand(command: string, handler: (...args: any[]) => any, pluginId: string): vscode.Disposable {
        const disposable = vscode.commands.registerCommand(command, handler);
        
        // Mantener registro de comandos por plugin para limpieza
        if (!this.commandDisposables.has(pluginId)) {
            this.commandDisposables.set(pluginId, []);
        }
        this.commandDisposables.get(pluginId)!.push(disposable);

        this.log(LogLevel.DEBUG, `Comando '${command}' registrado por plugin '${pluginId}'`, 'Kernel');
        
        return disposable;
    }

    /**
     * Sistema de logging
     */
    log(level: LogLevel, message: string, source: string): void {
        // Filtrar por nivel de log configurado
        if (!this.shouldLog(level)) {
            return;
        }

        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${level.toUpperCase()}] [${source}] ${message}`;
        
        // Log a la consola de salida
        this.outputChannel.appendLine(logMessage);

        // Log a la consola de desarrollo (solo en modo debug)
        if (level === LogLevel.DEBUG) {
            console.debug(logMessage);
        } else if (level === LogLevel.ERROR) {
            console.error(logMessage);
        } else if (level === LogLevel.WARN) {
            console.warn(logMessage);
        } else {
            console.log(logMessage);
        }
    }

    /**
     * Obtiene la configuración de la extensión
     */
    getConfiguration(): vscode.WorkspaceConfiguration {
        return vscode.workspace.getConfiguration('microkernel');
    }

    /**
     * Obtiene el contexto de la extensión de VSCode
     */
    getExtensionContext(): vscode.ExtensionContext {
        return this.extensionContext;
    }

    /**
     * Inicia el kernel
     */
    async start(): Promise<void> {
        this.log(LogLevel.INFO, 'Iniciando kernel del microkernel', 'Kernel');

        // Emitir evento de inicio
        await this.emitEvent(EventFactory.createKernelEvent(SystemEvents.KERNEL_STARTED));

        // Auto-cargar plugins si está configurado
        const config = this.getConfiguration();
        if (config.get<boolean>('autoLoadPlugins', true)) {
            await this.autoLoadPlugins();
        }

        this.log(LogLevel.INFO, 'Kernel iniciado exitosamente', 'Kernel');
    }

    /**
     * Detiene el kernel
     */
    async stop(): Promise<void> {
        this.log(LogLevel.INFO, 'Deteniendo kernel del microkernel', 'Kernel');

        // Desregistrar todos los plugins
        const pluginIds = Array.from(this.plugins.keys());
        for (const pluginId of pluginIds) {
            try {
                await this.unregisterPlugin(pluginId);
            } catch (error) {
                this.log(LogLevel.ERROR, `Error deteniendo plugin '${pluginId}': ${error}`, 'Kernel');
            }
        }

        // Limpiar el bus de eventos
        this.eventBus.clear();

        // Emitir evento de parada
        await this.emitEvent(EventFactory.createKernelEvent(SystemEvents.KERNEL_STOPPED));

        this.log(LogLevel.INFO, 'Kernel detenido', 'Kernel');
    }

    /**
     * Obtiene estadísticas del kernel
     */
    getStats(): any {
        return {
            pluginsCount: this.plugins.size,
            pluginsByState: this.getPluginsByState(),
            eventBusStats: this.eventBus.getStats(),
            commandsCount: Array.from(this.commandDisposables.values())
                .reduce((sum, disposables) => sum + disposables.length, 0)
        };
    }

    // --- Métodos privados ---

    private async checkDependencies(plugin: IPlugin): Promise<void> {
        if (!plugin.metadata.dependencies) {
            return;
        }

        for (const dependencyId of plugin.metadata.dependencies) {
            const dependency = this.plugins.get(dependencyId);
            
            if (!dependency) {
                throw new Error(`Plugin '${plugin.metadata.id}' requiere dependencia '${dependencyId}' que no está registrada`);
            }

            if (dependency.state !== PluginState.ACTIVE) {
                this.log(LogLevel.INFO, `Activando dependencia '${dependencyId}' para plugin '${plugin.metadata.id}'`, 'Kernel');
                await dependency.activate();
            }
        }
    }

    private async autoLoadPlugins(): Promise<void> {
        // En una implementación real, esto cargaría plugins desde el disco
        // Por ahora es un placeholder para la demostración
        this.log(LogLevel.INFO, 'Auto-carga de plugins habilitada', 'Kernel');
    }

    private cleanupPluginCommands(pluginId: string): void {
        const disposables = this.commandDisposables.get(pluginId);
        
        if (disposables) {
            disposables.forEach(disposable => disposable.dispose());
            this.commandDisposables.delete(pluginId);
            
            this.log(LogLevel.DEBUG, `Limpiados ${disposables.length} comando(s) del plugin '${pluginId}'`, 'Kernel');
        }
    }

    private updateLogLevel(): void {
        const config = this.getConfiguration();
        const levelString = config.get<string>('logLevel', 'info');
        this.logLevel = LogLevel[levelString.toUpperCase() as keyof typeof LogLevel] || LogLevel.INFO;
        
        this.log(LogLevel.INFO, `Nivel de logging actualizado a: ${this.logLevel}`, 'Kernel');
    }

    private shouldLog(level: LogLevel): boolean {
        const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
        const currentLevelIndex = levels.indexOf(this.logLevel);
        const messageLevelIndex = levels.indexOf(level);
        
        return messageLevelIndex >= currentLevelIndex;
    }

    private getPluginsByState(): { [state: string]: number } {
        const stateCount: { [state: string]: number } = {};
        
        for (const plugin of this.plugins.values()) {
            const state = plugin.state;
            stateCount[state] = (stateCount[state] || 0) + 1;
        }
        
        return stateCount;
    }
} 