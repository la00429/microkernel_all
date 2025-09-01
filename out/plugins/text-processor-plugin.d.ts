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
import { BasePlugin } from '../core/base-plugin';
/**
 * Plugin que proporciona funcionalidades de procesamiento de texto
 */
export declare class TextProcessorPlugin extends BasePlugin {
    private processedTexts;
    private transformationHistory;
    constructor();
    /**
     * Método llamado cuando el plugin se activa
     */
    protected onActivate(): Promise<void>;
    /**
     * Método llamado cuando el plugin se desactiva
     */
    protected onDeactivate(): Promise<void>;
    /**
     * Método llamado cuando el plugin se destruye
     */
    protected onDispose(): Promise<void>;
    /**
     * Información de estado personalizada
     */
    protected getCustomStatus(): Promise<{
        [key: string]: any;
    }>;
    /**
     * Muestra la interfaz principal del procesador de texto
     */
    private showTextProcessorInterface;
    /**
     * Analiza el texto del editor actual
     */
    private analyzeCurrentText;
    /**
     * Transforma el texto seleccionado o todo el texto
     */
    private transformText;
    /**
     * Muestra conteo detallado de palabras
     */
    private showWordCount;
    /**
     * Buscar y reemplazar texto
     */
    private findAndReplace;
    /**
     * Muestra estadísticas generales del plugin
     */
    private showStatistics;
    /**
     * Limpia el historial
     */
    private clearHistory;
    /**
     * Maneja eventos de análisis de texto
     */
    private handleTextAnalyzeEvent;
    /**
     * Maneja eventos de cálculos completados (demuestra comunicación entre plugins)
     */
    private handleCalculationEvent;
    private calculateTextStats;
    private calculateWordFrequency;
    private formatTextStats;
    private applyTransformation;
    private getLastProcessedTextInfo;
}
//# sourceMappingURL=text-processor-plugin.d.ts.map