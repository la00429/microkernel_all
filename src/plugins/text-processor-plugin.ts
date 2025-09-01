/**
 * Plugin Procesador de Texto
 * 
 * Este plugin demuestra funcionalidades más avanzadas del microkernel:
 * 
 * - Comunicación entre plugins via eventos
 * - Procesamiento de contenido del editor
 * - Transformaciones de texto
 * - Dependencias entre plugins (opcional)
 * - Estado compartido
 */

import * as vscode from 'vscode';
import { BasePlugin } from '../core/base-plugin';
import { LogLevel, KernelEvent, PluginMetadata } from '../core/interfaces';

interface TextStats {
    characters: number;
    words: number;
    lines: number;
    paragraphs: number;
}

/**
 * Plugin que proporciona funcionalidades de procesamiento de texto
 */
export class TextProcessorPlugin extends BasePlugin {
    private processedTexts: Map<string, TextStats> = new Map();
    private transformationHistory: string[] = [];

    constructor() {
        const metadata: PluginMetadata = {
            id: 'text-processor',
            name: 'Procesador de Texto del Microkernel',
            version: '1.0.0',
            description: 'Plugin para procesamiento y análisis de texto',
            author: 'Microkernel Demo',
            capabilities: ['text-processing', 'analysis', 'transformation'],
            dependencies: [] // Puede trabajar con calculadora pero no la requiere
        };

        super(metadata);
    }

    /**
     * Método llamado cuando el plugin se activa
     */
    protected async onActivate(): Promise<void> {
        // Registrar comandos principales
        this.registerCommand('microkernel.demo.textProcessor', async () => {
            await this.showTextProcessorInterface();
        });

        this.registerCommand('microkernel.textProcessor.analyze', async () => {
            await this.analyzeCurrentText();
        });

        this.registerCommand('microkernel.textProcessor.transform', async () => {
            await this.transformText();
        });

        this.registerCommand('microkernel.textProcessor.wordCount', async () => {
            await this.showWordCount();
        });

        this.registerCommand('microkernel.textProcessor.findReplace', async () => {
            await this.findAndReplace();
        });

        this.registerCommand('microkernel.textProcessor.statistics', async () => {
            await this.showStatistics();
        });

        // Suscribirse a eventos del sistema
        this.subscribeToEvent('text.analyze', this.handleTextAnalyzeEvent.bind(this));
        this.subscribeToEvent('calculator.calculation-completed', this.handleCalculationEvent.bind(this));
        
        this.log(LogLevel.INFO, 'Comandos del procesador de texto registrados');
    }

    /**
     * Método llamado cuando el plugin se desactiva
     */
    protected async onDeactivate(): Promise<void> {
        this.log(LogLevel.INFO, 'Plugin procesador de texto desactivado');
    }

    /**
     * Método llamado cuando el plugin se destruye
     */
    protected async onDispose(): Promise<void> {
        this.processedTexts.clear();
        this.transformationHistory = [];
        this.log(LogLevel.INFO, 'Estado del procesador de texto limpiado');
    }

    /**
     * Información de estado personalizada
     */
    protected async getCustomStatus(): Promise<{ [key: string]: any }> {
        return {
            processedTextsCount: this.processedTexts.size,
            transformationsCount: this.transformationHistory.length,
            lastProcessedText: this.getLastProcessedTextInfo()
        };
    }

    /**
     * Muestra la interfaz principal del procesador de texto
     */
    private async showTextProcessorInterface(): Promise<void> {
        const options = [
            'Analizar Texto Actual',
            'Transformar Texto',
            'Contar Palabras',
            'Buscar y Reemplazar',
            'Ver Estadísticas',
            'Limpiar Historial'
        ];

        const selection = await vscode.window.showQuickPick(options, {
            placeHolder: 'Procesador de Texto del Microkernel - Seleccione una opción'
        });

        if (!selection) {
            return;
        }

        switch (selection) {
            case 'Analizar Texto Actual':
                await this.analyzeCurrentText();
                break;
            case 'Transformar Texto':
                await this.transformText();
                break;
            case 'Contar Palabras':
                await this.showWordCount();
                break;
            case 'Buscar y Reemplazar':
                await this.findAndReplace();
                break;
            case 'Ver Estadísticas':
                await this.showStatistics();
                break;
            case 'Limpiar Historial':
                await this.clearHistory();
                break;
        }
    }

    /**
     * Analiza el texto del editor actual
     */
    private async analyzeCurrentText(): Promise<void> {
        const editor = vscode.window.activeTextEditor;
        
        if (!editor) {
            vscode.window.showWarningMessage('No hay editor activo');
            return;
        }

        const text = editor.document.getText();
        
        if (!text.trim()) {
            vscode.window.showWarningMessage('El editor está vacío');
            return;
        }

        const stats = this.calculateTextStats(text);
        const documentUri = editor.document.uri.toString();
        
        // Guardar estadísticas
        this.processedTexts.set(documentUri, stats);
        
        // Mostrar resultados
        const message = this.formatTextStats(stats);
        vscode.window.showInformationMessage(message);
        
        // Emitir evento de análisis completado
        await this.emitEvent('text.analysis-completed', {
            documentUri,
            stats,
            timestamp: Date.now()
        });

        this.log(LogLevel.INFO, `Texto analizado: ${message}`);
    }

    /**
     * Transforma el texto seleccionado o todo el texto
     */
    private async transformText(): Promise<void> {
        const editor = vscode.window.activeTextEditor;
        
        if (!editor) {
            vscode.window.showWarningMessage('No hay editor activo');
            return;
        }

        const transformations = [
            'MAYÚSCULAS',
            'minúsculas',
            'Capitalizar Palabras',
            'Invertir Texto',
            'Remover Espacios Extra',
            'Contar Líneas Vacías',
            'Generar Resumen'
        ];

        const transformation = await vscode.window.showQuickPick(transformations, {
            placeHolder: 'Seleccione el tipo de transformación'
        });

        if (!transformation) {
            return;
        }

        const selection = editor.selection;
        const text = selection.isEmpty ? editor.document.getText() : editor.document.getText(selection);
        
        if (!text.trim()) {
            vscode.window.showWarningMessage('No hay texto para transformar');
            return;
        }

        const transformedText = await this.applyTransformation(text, transformation);
        
        if (transformedText !== null) {
            // Aplicar transformación
            await editor.edit(editBuilder => {
                if (selection.isEmpty) {
                    const fullRange = new vscode.Range(
                        editor.document.positionAt(0),
                        editor.document.positionAt(editor.document.getText().length)
                    );
                    editBuilder.replace(fullRange, transformedText);
                } else {
                    editBuilder.replace(selection, transformedText);
                }
            });

            // Registrar transformación
            this.transformationHistory.push(`${transformation}: ${new Date().toLocaleString()}`);
            
            vscode.window.showInformationMessage(`Transformación aplicada: ${transformation}`);
            this.log(LogLevel.INFO, `Transformación aplicada: ${transformation}`);
        }
    }

    /**
     * Muestra conteo detallado de palabras
     */
    private async showWordCount(): Promise<void> {
        const editor = vscode.window.activeTextEditor;
        
        if (!editor) {
            vscode.window.showWarningMessage('No hay editor activo');
            return;
        }

        const text = editor.document.getText();
        const stats = this.calculateTextStats(text);
        
        // Análisis más detallado
        const wordFrequency = this.calculateWordFrequency(text);
        const topWords = Array.from(wordFrequency.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        const message = `📊 Análisis de Texto Detallado:
${this.formatTextStats(stats)}

🔤 Palabras más frecuentes:
${topWords.map((word, index) => `${index + 1}. "${word[0]}" (${word[1]} veces)`).join('\n')}`;

        // Mostrar en panel de salida para texto largo
        const outputChannel = vscode.window.createOutputChannel('Análisis de Texto');
        outputChannel.clear();
        outputChannel.appendLine(message);
        outputChannel.show();

        vscode.window.showInformationMessage('Análisis detallado mostrado en el panel de salida');
    }

    /**
     * Buscar y reemplazar texto
     */
    private async findAndReplace(): Promise<void> {
        const editor = vscode.window.activeTextEditor;
        
        if (!editor) {
            vscode.window.showWarningMessage('No hay editor activo');
            return;
        }

        const searchText = await vscode.window.showInputBox({
            prompt: 'Texto a buscar',
            placeHolder: 'Ingrese el texto que desea buscar'
        });

        if (!searchText) {
            return;
        }

        const replaceText = await vscode.window.showInputBox({
            prompt: 'Texto de reemplazo',
            placeHolder: 'Ingrese el texto de reemplazo (vacío para eliminar)'
        });

        if (replaceText === undefined) {
            return;
        }

        const text = editor.document.getText();
        const occurrences = (text.match(new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length;
        
        if (occurrences === 0) {
            vscode.window.showInformationMessage(`No se encontraron ocurrencias de "${searchText}"`);
            return;
        }

        const confirm = await vscode.window.showInformationMessage(
            `Se encontraron ${occurrences} ocurrencia(s) de "${searchText}". ¿Reemplazar todas?`,
            'Sí',
            'No'
        );

        if (confirm === 'Sí') {
            const newText = text.replace(
                new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'),
                replaceText
            );

            await editor.edit(editBuilder => {
                const fullRange = new vscode.Range(
                    editor.document.positionAt(0),
                    editor.document.positionAt(text.length)
                );
                editBuilder.replace(fullRange, newText);
            });

            vscode.window.showInformationMessage(`${occurrences} reemplazo(s) realizado(s)`);
            this.log(LogLevel.INFO, `Reemplazo realizado: "${searchText}" -> "${replaceText}" (${occurrences} veces)`);
        }
    }

    /**
     * Muestra estadísticas generales del plugin
     */
    private async showStatistics(): Promise<void> {
        const totalTexts = this.processedTexts.size;
        const totalTransformations = this.transformationHistory.length;
        
        let totalStats: TextStats = { characters: 0, words: 0, lines: 0, paragraphs: 0 };
        for (const stats of this.processedTexts.values()) {
            totalStats.characters += stats.characters;
            totalStats.words += stats.words;
            totalStats.lines += stats.lines;
            totalStats.paragraphs += stats.paragraphs;
        }

        const message = `📈 Estadísticas del Procesador de Texto:

📄 Textos procesados: ${totalTexts}
🔄 Transformaciones realizadas: ${totalTransformations}

📊 Totales acumulados:
${this.formatTextStats(totalStats)}

🕒 Últimas transformaciones:
${this.transformationHistory.slice(-5).reverse().join('\n')}`;

        const outputChannel = vscode.window.createOutputChannel('Estadísticas del Procesador');
        outputChannel.clear();
        outputChannel.appendLine(message);
        outputChannel.show();

        vscode.window.showInformationMessage('Estadísticas mostradas en el panel de salida');
    }

    /**
     * Limpia el historial
     */
    private async clearHistory(): Promise<void> {
        const choice = await vscode.window.showInformationMessage(
            '¿Qué historial desea limpiar?',
            'Textos Procesados',
            'Transformaciones',
            'Todo',
            'Cancelar'
        );

        switch (choice) {
            case 'Textos Procesados':
                this.processedTexts.clear();
                vscode.window.showInformationMessage('Historial de textos procesados limpiado');
                break;
            case 'Transformaciones':
                this.transformationHistory = [];
                vscode.window.showInformationMessage('Historial de transformaciones limpiado');
                break;
            case 'Todo':
                this.processedTexts.clear();
                this.transformationHistory = [];
                vscode.window.showInformationMessage('Todo el historial limpiado');
                break;
        }
    }

    /**
     * Maneja eventos de análisis de texto
     */
    private async handleTextAnalyzeEvent(event: KernelEvent): Promise<void> {
        const { text } = event.data;
        
        if (typeof text !== 'string') {
            this.log(LogLevel.WARN, 'Evento de análisis recibido con texto inválido');
            return;
        }

        const stats = this.calculateTextStats(text);
        
        await this.emitEvent('text.external-analysis-completed', {
            stats,
            requestSource: event.source,
            timestamp: Date.now()
        });

        this.log(LogLevel.INFO, `Análisis externo completado para plugin: ${event.source}`);
    }

    /**
     * Maneja eventos de cálculos completados (demuestra comunicación entre plugins)
     */
    private async handleCalculationEvent(event: KernelEvent): Promise<void> {
        const { operationText, newResult } = event.data;
        
        // Agregar el resultado del cálculo como comentario al editor activo
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            const position = editor.selection.active;
            await editor.edit(editBuilder => {
                editBuilder.insert(position, `\n// Cálculo realizado: ${operationText}\n`);
            });

            this.log(LogLevel.INFO, `Resultado de calculadora insertado en el texto: ${operationText}`);
        }
    }

    // --- Métodos de utilidad ---

    private calculateTextStats(text: string): TextStats {
        const lines = text.split('\n');
        const paragraphs = text.split('\n\n').filter(p => p.trim().length > 0);
        const words = text.trim().split(/\s+/).filter(w => w.length > 0);

        return {
            characters: text.length,
            words: words.length,
            lines: lines.length,
            paragraphs: paragraphs.length
        };
    }

    private calculateWordFrequency(text: string): Map<string, number> {
        const words = text.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .split(/\s+/)
            .filter(w => w.length > 2); // Palabras de más de 2 caracteres

        const frequency = new Map<string, number>();
        for (const word of words) {
            frequency.set(word, (frequency.get(word) || 0) + 1);
        }

        return frequency;
    }

    private formatTextStats(stats: TextStats): string {
        return `📝 Caracteres: ${stats.characters.toLocaleString()}
📄 Palabras: ${stats.words.toLocaleString()}
📋 Líneas: ${stats.lines.toLocaleString()}
📑 Párrafos: ${stats.paragraphs.toLocaleString()}`;
    }

    private async applyTransformation(text: string, transformation: string): Promise<string | null> {
        switch (transformation) {
            case 'MAYÚSCULAS':
                return text.toUpperCase();
            case 'minúsculas':
                return text.toLowerCase();
            case 'Capitalizar Palabras':
                return text.replace(/\b\w/g, char => char.toUpperCase());
            case 'Invertir Texto':
                return text.split('').reverse().join('');
            case 'Remover Espacios Extra':
                return text.replace(/\s+/g, ' ').trim();
            case 'Contar Líneas Vacías':
                const emptyLines = text.split('\n').filter(line => !line.trim()).length;
                vscode.window.showInformationMessage(`Líneas vacías encontradas: ${emptyLines}`);
                return null; // No modifica el texto
            case 'Generar Resumen':
                const stats = this.calculateTextStats(text);
                const summary = `=== RESUMEN ===
${this.formatTextStats(stats)}
=== FIN RESUMEN ===

${text}`;
                return summary;
            default:
                return text;
        }
    }

    private getLastProcessedTextInfo(): string | null {
        if (this.processedTexts.size === 0) {
            return null;
        }

        const lastEntry = Array.from(this.processedTexts.entries()).pop();
        if (!lastEntry) {
            return null;
        }

        const [uri, stats] = lastEntry;
        return `${uri.split('/').pop()}: ${stats.words} palabras`;
    }
} 