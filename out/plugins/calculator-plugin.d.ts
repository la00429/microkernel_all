/**
 * Plugin de Calculadora
 *
 * Este plugin demuestra cómo implementar un plugin simple en el microkernel:
 *
 * - Hereda de BasePlugin para simplificar la implementación
 * - Registra comandos de VSCode
 * - Maneja eventos del sistema
 * - Proporciona capacidades de cálculo
 * - Mantiene estado interno
 */
import { BasePlugin } from '../core/base-plugin';
/**
 * Plugin que proporciona funcionalidades de calculadora
 */
export declare class CalculatorPlugin extends BasePlugin {
    private lastResult;
    private history;
    private maxHistorySize;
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
     * Muestra la interfaz principal de la calculadora
     */
    private showCalculatorInterface;
    /**
     * Realiza una operación simple con dos operandos independientes
     */
    private performSimpleOperation;
    /**
     * Realiza operaciones acumulativas (usa el resultado anterior)
     */
    private performAccumulativeOperation;
    /**
     * Realiza una operación matemática (método original para compatibilidad)
     */
    private performOperation;
    /**
     * Muestra el historial de operaciones
     */
    private showHistory;
    /**
     * Limpia la calculadora
     */
    private clearCalculator;
    /**
     * Maneja eventos de cálculo enviados por otros plugins
     */
    private handleCalculateEvent;
    /**
     * Agrega una entrada al historial
     */
    private addToHistory;
    /**
     * Evaluación simple de expresiones matemáticas
     * ADVERTENCIA: Esta implementación es para demostración solamente
     */
    private evaluateSimpleExpression;
}
//# sourceMappingURL=calculator-plugin.d.ts.map