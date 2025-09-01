"use strict";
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
exports.CalculatorPlugin = void 0;
const vscode = __importStar(require("vscode"));
const base_plugin_1 = require("../core/base-plugin");
const interfaces_1 = require("../core/interfaces");
/**
 * Plugin que proporciona funcionalidades de calculadora
 */
class CalculatorPlugin extends base_plugin_1.BasePlugin {
    constructor() {
        const metadata = {
            id: 'calculator',
            name: 'Calculadora del Microkernel',
            version: '1.0.0',
            description: 'Plugin que proporciona funcionalidades básicas de calculadora',
            author: 'Microkernel Demo',
            capabilities: ['calculator', 'math', 'utility'],
            dependencies: [] // No tiene dependencias
        };
        super(metadata);
        this.lastResult = 0;
        this.history = [];
        this.maxHistorySize = 50;
    }
    /**
     * Método llamado cuando el plugin se activa
     */
    async onActivate() {
        // Registrar comandos de VSCode
        this.registerCommand('microkernel.demo.calculator', async () => {
            await this.showCalculatorInterface();
        });
        this.registerCommand('microkernel.calculator.add', async () => {
            await this.performOperation('add');
        });
        this.registerCommand('microkernel.calculator.subtract', async () => {
            await this.performOperation('subtract');
        });
        this.registerCommand('microkernel.calculator.multiply', async () => {
            await this.performOperation('multiply');
        });
        this.registerCommand('microkernel.calculator.divide', async () => {
            await this.performOperation('divide');
        });
        this.registerCommand('microkernel.calculator.history', async () => {
            await this.showHistory();
        });
        this.registerCommand('microkernel.calculator.clear', async () => {
            await this.clearCalculator();
        });
        // Suscribirse a eventos del sistema
        this.subscribeToEvent('calculator.calculate', this.handleCalculateEvent.bind(this));
        this.log(interfaces_1.LogLevel.INFO, 'Comandos de calculadora registrados');
    }
    /**
     * Método llamado cuando el plugin se desactiva
     */
    async onDeactivate() {
        // Los comandos se limpian automáticamente por el kernel
        this.log(interfaces_1.LogLevel.INFO, 'Plugin de calculadora desactivado');
    }
    /**
     * Método llamado cuando el plugin se destruye
     */
    async onDispose() {
        // Limpiar estado interno
        this.history = [];
        this.lastResult = 0;
        this.log(interfaces_1.LogLevel.INFO, 'Estado de calculadora limpiado');
    }
    /**
     * Información de estado personalizada
     */
    async getCustomStatus() {
        return {
            lastResult: this.lastResult,
            historySize: this.history.length,
            maxHistorySize: this.maxHistorySize
        };
    }
    /**
     * Muestra la interfaz principal de la calculadora
     */
    async showCalculatorInterface() {
        const options = [
            'Operación Simple (a + b)',
            'Operación Acumulativa (resultado + b)',
            '---',
            'Ver Historial',
            'Limpiar'
        ];
        const selection = await vscode.window.showQuickPick(options, {
            placeHolder: `Calculadora del Microkernel - Último resultado: ${this.lastResult}`
        });
        if (!selection) {
            return;
        }
        switch (selection) {
            case 'Operación Simple (a + b)':
                await this.performSimpleOperation();
                break;
            case 'Operación Acumulativa (resultado + b)':
                await this.performAccumulativeOperation();
                break;
            case 'Ver Historial':
                await this.showHistory();
                break;
            case 'Limpiar':
                await this.clearCalculator();
                break;
        }
    }
    /**
     * Realiza una operación simple con dos operandos independientes
     */
    async performSimpleOperation() {
        // Seleccionar operación
        const operations = [
            { label: 'Suma (+)', value: 'add', symbol: '+' },
            { label: 'Resta (-)', value: 'subtract', symbol: '-' },
            { label: 'Multiplicación (×)', value: 'multiply', symbol: '×' },
            { label: 'División (÷)', value: 'divide', symbol: '÷' }
        ];
        const operationChoice = await vscode.window.showQuickPick(operations, {
            placeHolder: 'Seleccione la operación a realizar'
        });
        if (!operationChoice) {
            return;
        }
        // Pedir primer operando
        const firstOperandInput = await vscode.window.showInputBox({
            prompt: `Ingrese el primer número`,
            placeHolder: 'Ejemplo: 10',
            validateInput: (value) => {
                const num = parseFloat(value);
                if (isNaN(num)) {
                    return 'Por favor ingrese un número válido';
                }
                return null;
            }
        });
        if (firstOperandInput === undefined) {
            return;
        }
        // Pedir segundo operando
        const secondOperandInput = await vscode.window.showInputBox({
            prompt: `Ingrese el segundo número para: ${firstOperandInput} ${operationChoice.symbol} ?`,
            placeHolder: 'Ejemplo: 5',
            validateInput: (value) => {
                const num = parseFloat(value);
                if (isNaN(num)) {
                    return 'Por favor ingrese un número válido';
                }
                if (operationChoice.value === 'divide' && num === 0) {
                    return 'No se puede dividir por cero';
                }
                return null;
            }
        });
        if (secondOperandInput === undefined) {
            return;
        }
        const firstOperand = parseFloat(firstOperandInput);
        const secondOperand = parseFloat(secondOperandInput);
        try {
            let result;
            let operationText;
            switch (operationChoice.value) {
                case 'add':
                    result = firstOperand + secondOperand;
                    operationText = `${firstOperand} + ${secondOperand} = ${result}`;
                    break;
                case 'subtract':
                    result = firstOperand - secondOperand;
                    operationText = `${firstOperand} - ${secondOperand} = ${result}`;
                    break;
                case 'multiply':
                    result = firstOperand * secondOperand;
                    operationText = `${firstOperand} × ${secondOperand} = ${result}`;
                    break;
                case 'divide':
                    result = firstOperand / secondOperand;
                    operationText = `${firstOperand} ÷ ${secondOperand} = ${result}`;
                    break;
                default:
                    throw new Error(`Operación no soportada: ${operationChoice.value}`);
            }
            // Actualizar resultado
            this.lastResult = result;
            // Agregar al historial
            this.addToHistory(operationText);
            // Emitir evento de cálculo
            await this.emitEvent('calculator.calculation-completed', {
                operation: operationChoice.value,
                firstOperand,
                secondOperand,
                result,
                operationText
            });
            // Mostrar resultado
            vscode.window.showInformationMessage(`✅ ${operationText}`);
            this.log(interfaces_1.LogLevel.INFO, `Operación simple completada: ${operationText}`);
        }
        catch (error) {
            const errorMessage = `Error en cálculo: ${error}`;
            vscode.window.showErrorMessage(errorMessage);
            this.log(interfaces_1.LogLevel.ERROR, errorMessage);
        }
    }
    /**
     * Realiza operaciones acumulativas (usa el resultado anterior)
     */
    async performAccumulativeOperation() {
        const operations = [
            { label: 'Suma (+)', value: 'add', symbol: '+' },
            { label: 'Resta (-)', value: 'subtract', symbol: '-' },
            { label: 'Multiplicación (×)', value: 'multiply', symbol: '×' },
            { label: 'División (÷)', value: 'divide', symbol: '÷' }
        ];
        const operationChoice = await vscode.window.showQuickPick(operations, {
            placeHolder: `Resultado actual: ${this.lastResult} - Seleccione operación`
        });
        if (!operationChoice) {
            return;
        }
        await this.performOperation(operationChoice.value);
    }
    /**
     * Realiza una operación matemática (método original para compatibilidad)
     */
    async performOperation(operation) {
        const operationSymbols = {
            add: '+',
            subtract: '-',
            multiply: '×',
            divide: '÷'
        };
        const symbol = operationSymbols[operation];
        const inputValue = await vscode.window.showInputBox({
            prompt: `Ingrese el número para ${operation} ${symbol} ${this.lastResult}`,
            placeHolder: 'Ejemplo: 5.5',
            validateInput: (value) => {
                const num = parseFloat(value);
                if (isNaN(num)) {
                    return 'Por favor ingrese un número válido';
                }
                if (operation === 'divide' && num === 0) {
                    return 'No se puede dividir por cero';
                }
                return null;
            }
        });
        if (inputValue === undefined) {
            return; // Usuario canceló
        }
        const operand = parseFloat(inputValue);
        const previousResult = this.lastResult;
        try {
            let newResult;
            let operationText;
            switch (operation) {
                case 'add':
                    newResult = this.lastResult + operand;
                    operationText = `${previousResult} + ${operand} = ${newResult}`;
                    break;
                case 'subtract':
                    newResult = this.lastResult - operand;
                    operationText = `${previousResult} - ${operand} = ${newResult}`;
                    break;
                case 'multiply':
                    newResult = this.lastResult * operand;
                    operationText = `${previousResult} × ${operand} = ${newResult}`;
                    break;
                case 'divide':
                    newResult = this.lastResult / operand;
                    operationText = `${previousResult} ÷ ${operand} = ${newResult}`;
                    break;
                default:
                    throw new Error(`Operación no soportada: ${operation}`);
            }
            // Actualizar resultado
            this.lastResult = newResult;
            // Agregar al historial
            this.addToHistory(operationText);
            // Emitir evento de cálculo
            await this.emitEvent('calculator.calculation-completed', {
                operation,
                operand,
                previousResult,
                newResult,
                operationText
            });
            // Mostrar resultado
            vscode.window.showInformationMessage(`Resultado: ${newResult}`);
            this.log(interfaces_1.LogLevel.INFO, `Operación completada: ${operationText}`);
        }
        catch (error) {
            const errorMessage = `Error en cálculo: ${error}`;
            vscode.window.showErrorMessage(errorMessage);
            this.log(interfaces_1.LogLevel.ERROR, errorMessage);
        }
    }
    /**
     * Muestra el historial de operaciones
     */
    async showHistory() {
        if (this.history.length === 0) {
            vscode.window.showInformationMessage('El historial está vacío');
            return;
        }
        const reversedHistory = [...this.history].reverse();
        const selection = await vscode.window.showQuickPick(reversedHistory, {
            placeHolder: `Historial de operaciones (${this.history.length} entradas)`
        });
        if (selection) {
            // Extraer el resultado de la operación seleccionada
            const resultMatch = selection.match(/= ([-\d.]+)$/);
            if (resultMatch) {
                const result = parseFloat(resultMatch[1]);
                const useResult = await vscode.window.showInformationMessage(`¿Usar ${result} como nuevo resultado actual?`, 'Sí', 'No');
                if (useResult === 'Sí') {
                    this.lastResult = result;
                    vscode.window.showInformationMessage(`Resultado actual actualizado a: ${result}`);
                }
            }
        }
    }
    /**
     * Limpia la calculadora
     */
    async clearCalculator() {
        const choice = await vscode.window.showInformationMessage('¿Qué desea limpiar?', 'Solo Resultado', 'Solo Historial', 'Todo', 'Cancelar');
        switch (choice) {
            case 'Solo Resultado':
                this.lastResult = 0;
                vscode.window.showInformationMessage('Resultado limpiado');
                break;
            case 'Solo Historial':
                this.history = [];
                vscode.window.showInformationMessage('Historial limpiado');
                break;
            case 'Todo':
                this.lastResult = 0;
                this.history = [];
                vscode.window.showInformationMessage('Calculadora completamente limpiada');
                break;
            case 'Cancelar':
            default:
                return;
        }
        await this.emitEvent('calculator.cleared', { choice });
        this.log(interfaces_1.LogLevel.INFO, `Calculadora limpiada: ${choice}`);
    }
    /**
     * Maneja eventos de cálculo enviados por otros plugins
     */
    async handleCalculateEvent(event) {
        const { expression } = event.data;
        if (typeof expression !== 'string') {
            this.log(interfaces_1.LogLevel.WARN, 'Evento de cálculo recibido con expresión inválida');
            return;
        }
        try {
            // Evaluación simple de expresiones matemáticas
            // NOTA: En producción, usar una librería segura de evaluación matemática
            const result = this.evaluateSimpleExpression(expression);
            this.lastResult = result;
            this.addToHistory(`${expression} = ${result}`);
            await this.emitEvent('calculator.external-calculation-completed', {
                expression,
                result,
                requestSource: event.source
            });
            this.log(interfaces_1.LogLevel.INFO, `Cálculo externo completado: ${expression} = ${result}`);
        }
        catch (error) {
            this.log(interfaces_1.LogLevel.ERROR, `Error en cálculo externo '${expression}': ${error}`);
            await this.emitEvent('calculator.calculation-error', {
                expression,
                error: error instanceof Error ? error.message : String(error),
                requestSource: event.source
            });
        }
    }
    /**
     * Agrega una entrada al historial
     */
    addToHistory(entry) {
        this.history.push(`[${new Date().toLocaleTimeString()}] ${entry}`);
        // Mantener tamaño máximo del historial
        if (this.history.length > this.maxHistorySize) {
            this.history = this.history.slice(-this.maxHistorySize);
        }
    }
    /**
     * Evaluación simple de expresiones matemáticas
     * ADVERTENCIA: Esta implementación es para demostración solamente
     */
    evaluateSimpleExpression(expression) {
        // Limpiar la expresión
        const cleanExpression = expression.replace(/[^0-9+\-*/().]/g, '');
        // Validar que solo contenga caracteres permitidos
        if (!/^[0-9+\-*/().\s]+$/.test(cleanExpression)) {
            throw new Error('Expresión contiene caracteres no permitidos');
        }
        // Evaluar usando Function (no recomendado en producción)
        // En producción, usar una librería como math.js o implementar un parser seguro
        const result = Function(`"use strict"; return (${cleanExpression})`)();
        if (typeof result !== 'number' || !isFinite(result)) {
            throw new Error('El resultado no es un número válido');
        }
        return result;
    }
}
exports.CalculatorPlugin = CalculatorPlugin;
//# sourceMappingURL=calculator-plugin.js.map