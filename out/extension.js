"use strict";
/**
 * Punto de entrada principal de la extensión VSCode
 *
 * Este archivo demuestra cómo inicializar un microkernel y registrar plugins.
 * Es la implementación práctica del patrón arquitectónico microkernel.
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
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const kernel_1 = require("./core/kernel");
const calculator_plugin_1 = require("./plugins/calculator-plugin");
const developer_utils_plugin_1 = require("./plugins/developer-utils-plugin");
const text_processor_plugin_1 = require("./plugins/text-processor-plugin");
const interfaces_1 = require("./core/interfaces");
// Instancia global del kernel
let kernel;
/**
 * Función que se ejecuta cuando se activa la extensión
 */
async function activate(context) {
    console.log('🚀 Activando extensión Microkernel...');
    try {
        // 1. Inicializar el kernel del microkernel
        kernel = new kernel_1.Kernel(context);
        await kernel.start();
        // 2. Crear e instanciar plugins
        const calculatorPlugin = new calculator_plugin_1.CalculatorPlugin();
        const developerUtilsPlugin = new developer_utils_plugin_1.DeveloperUtilsPlugin();
        const textProcessorPlugin = new text_processor_plugin_1.TextProcessorPlugin();
        // 3. Registrar plugins en el kernel
        await kernel.registerPlugin(calculatorPlugin);
        await kernel.registerPlugin(developerUtilsPlugin);
        await kernel.registerPlugin(textProcessorPlugin);
        // 4. Activar plugins
        await calculatorPlugin.activate();
        await developerUtilsPlugin.activate();
        await textProcessorPlugin.activate();
        // 5. Registrar comandos principales de gestión del microkernel
        registerManagementCommands(context);
        // 6. Mostrar mensaje de bienvenida
        vscode.window.showInformationMessage('✅ Microkernel inicializado correctamente. Plugins activos: Calculadora, Procesador de Texto y Utilidades de Desarrollador. Use Ctrl+Shift+P y busque "Microkernel" o "Demo".');
        kernel.log(interfaces_1.LogLevel.INFO, 'Extensión Microkernel activada exitosamente', 'Extension');
    }
    catch (error) {
        console.error('❌ Error activando la extensión Microkernel:', error);
        vscode.window.showErrorMessage(`Error inicializando Microkernel: ${error}`);
    }
}
exports.activate = activate;
/**
 * Función que se ejecuta cuando se desactiva la extensión
 */
async function deactivate() {
    console.log('🛑 Desactivando extensión Microkernel...');
    try {
        if (kernel) {
            await kernel.stop();
            kernel.log(interfaces_1.LogLevel.INFO, 'Extensión Microkernel desactivada', 'Extension');
        }
    }
    catch (error) {
        console.error('❌ Error desactivando la extensión:', error);
    }
}
exports.deactivate = deactivate;
/**
 * Registra comandos de gestión del microkernel
 */
function registerManagementCommands(context) {
    // Comando para mostrar información del microkernel
    const showInfoCommand = vscode.commands.registerCommand('microkernel.showInfo', async () => {
        await showMicrokernelInfo();
    });
    // Comando para listar plugins
    const listPluginsCommand = vscode.commands.registerCommand('microkernel.listPlugins', async () => {
        await showPluginsList();
    });
    // Comando para cargar un plugin (placeholder para futuras extensiones)
    const loadPluginCommand = vscode.commands.registerCommand('microkernel.loadPlugin', async () => {
        await loadPluginInteractive();
    });
    // Comando para descargar un plugin
    const unloadPluginCommand = vscode.commands.registerCommand('microkernel.unloadPlugin', async () => {
        await unloadPluginInteractive();
    });
    // Agregar a las suscripciones para limpieza automática
    context.subscriptions.push(showInfoCommand, listPluginsCommand, loadPluginCommand, unloadPluginCommand);
}
/**
 * Muestra información detallada del microkernel
 */
async function showMicrokernelInfo() {
    const stats = kernel.getStats();
    const info = `
🔧 **Microkernel Architecture Demo**

📊 **Estadísticas del Sistema:**
• Plugins registrados: ${stats.pluginsCount}
• Comandos registrados: ${stats.commandsCount}

📈 **Estado de Plugins:**
${Object.entries(stats.pluginsByState)
        .map(([state, count]) => `• ${state}: ${count}`)
        .join('\n')}

🎯 **¿Qué es un Microkernel?**

Un microkernel es un patrón arquitectónico donde:

1. **Núcleo Mínimo (Kernel)**: Proporciona solo servicios esenciales
   - Gestión de plugins
   - Sistema de eventos
   - Logging y configuración

2. **Plugins Independientes**: Proporcionan funcionalidades específicas
   - Se cargan/descargan dinámicamente
   - Comunican via eventos
   - Implementan interfaces estándar

3. **Ventajas**:
   - Modularidad extrema
   - Fácil extensibilidad
   - Mantenimiento simplificado
   - Tolerancia a fallos

**🔌 Plugins Disponibles:**
• 🧮 Calculadora: Operaciones matemáticas básicas
• 📝 Procesador de Texto: Análisis y transformación de texto
• 🛠️ Developer Utils: Herramientas para programadores

**🚀 Prueba las utilidades de desarrollador:**
• UUIDs, Base64, formateo JSON
• Generadores de hash y código
• Conversores de texto y timestamps
    `.trim();
    // Mostrar en panel de salida
    const outputChannel = vscode.window.createOutputChannel('Microkernel Info');
    outputChannel.clear();
    outputChannel.appendLine(info);
    outputChannel.show();
    vscode.window.showInformationMessage('Información del Microkernel mostrada en el panel de salida');
}
/**
 * Muestra la lista de plugins registrados
 */
async function showPluginsList() {
    const plugins = kernel.getAllPlugins();
    if (plugins.size === 0) {
        vscode.window.showInformationMessage('No hay plugins registrados');
        return;
    }
    const pluginItems = [];
    for (const [id, plugin] of plugins) {
        const status = await plugin.getStatus();
        pluginItems.push({
            label: `$(extensions) ${plugin.metadata.name}`,
            description: `v${plugin.metadata.version} - ${plugin.state}`,
            detail: plugin.metadata.description,
            plugin
        });
    }
    const selection = await vscode.window.showQuickPick(pluginItems, {
        placeHolder: 'Plugins registrados en el microkernel'
    });
    if (selection) {
        const status = await selection.plugin.getStatus();
        const details = `
📦 **${selection.plugin.metadata.name}**

🔹 **Información Básica:**
• ID: ${status.id}
• Versión: ${status.version}
• Estado: ${status.state}
• Autor: ${selection.plugin.metadata.author}

🎯 **Capacidades:**
${status.capabilities.map((cap) => `• ${cap}`).join('\n')}

📊 **Estado Detallado:**
${Object.entries(status)
            .filter(([key]) => !['id', 'name', 'version', 'state', 'capabilities'].includes(key))
            .map(([key, value]) => `• ${key}: ${JSON.stringify(value)}`)
            .join('\n')}
        `.trim();
        const outputChannel = vscode.window.createOutputChannel('Plugin Details');
        outputChannel.clear();
        outputChannel.appendLine(details);
        outputChannel.show();
    }
}
/**
 * Interfaz para cargar plugins (futuras extensiones)
 */
async function loadPluginInteractive() {
    vscode.window.showInformationMessage('Funcionalidad de carga dinámica de plugins no implementada en esta demo. ' +
        'En una implementación real, esto permitiría cargar plugins desde archivos o registros externos.');
}
/**
 * Interfaz para descargar plugins
 */
async function unloadPluginInteractive() {
    const plugins = kernel.getAllPlugins();
    if (plugins.size === 0) {
        vscode.window.showInformationMessage('No hay plugins para descargar');
        return;
    }
    const pluginItems = Array.from(plugins.values()).map(plugin => ({
        label: plugin.metadata.name,
        description: `${plugin.metadata.version} - ${plugin.state}`,
        detail: plugin.metadata.description,
        pluginId: plugin.metadata.id
    }));
    const selection = await vscode.window.showQuickPick(pluginItems, {
        placeHolder: 'Seleccione el plugin a descargar'
    });
    if (selection) {
        const confirm = await vscode.window.showWarningMessage(`¿Está seguro de que desea descargar el plugin "${selection.label}"?`, 'Sí', 'No');
        if (confirm === 'Sí') {
            try {
                await kernel.unregisterPlugin(selection.pluginId);
                vscode.window.showInformationMessage(`Plugin "${selection.label}" descargado exitosamente`);
            }
            catch (error) {
                vscode.window.showErrorMessage(`Error descargando plugin: ${error}`);
            }
        }
    }
}
//# sourceMappingURL=extension.js.map