"use strict";
/**
 * Plugin de Utilidades para Desarrolladores
 *
 * Este plugin proporciona herramientas reales que los programadores usan diariamente:
 * - Generador de UUIDs
 * - Encoders/Decoders (Base64, URL, HTML)
 * - Formateo de JSON/XML
 * - Generador de hashes (MD5, SHA)
 * - Conversor de casos (camelCase, snake_case, etc.)
 * - Generador de código boilerplate
 * - Utilidades de timestamp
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
exports.DeveloperUtilsPlugin = void 0;
const vscode = __importStar(require("vscode"));
const base_plugin_1 = require("../core/base-plugin");
const interfaces_1 = require("../core/interfaces");
const crypto = __importStar(require("crypto"));
/**
 * Plugin con herramientas útiles para desarrolladores
 */
class DeveloperUtilsPlugin extends base_plugin_1.BasePlugin {
    constructor() {
        const metadata = {
            id: 'developer-utils',
            name: 'Utilidades para Desarrolladores',
            version: '1.0.0',
            description: 'Herramientas esenciales para programadores: UUIDs, encoders, formateo, etc.',
            author: 'Microkernel Demo',
            capabilities: ['developer-tools', 'utilities', 'formatting', 'generation'],
            dependencies: []
        };
        super(metadata);
        this.recentGenerations = [];
        this.maxHistorySize = 20;
    }
    async onActivate() {
        // Registrar comando principal
        this.registerCommand('microkernel.demo.developerUtils', async () => {
            await this.showDeveloperUtilsMenu();
        });
        // Comandos específicos
        this.registerCommand('microkernel.devUtils.generateUUID', async () => {
            await this.generateUUID();
        });
        this.registerCommand('microkernel.devUtils.encodeBase64', async () => {
            await this.encodeBase64();
        });
        this.registerCommand('microkernel.devUtils.decodeBase64', async () => {
            await this.decodeBase64();
        });
        this.registerCommand('microkernel.devUtils.formatJSON', async () => {
            await this.formatJSON();
        });
        this.registerCommand('microkernel.devUtils.generateHash', async () => {
            await this.generateHash();
        });
        this.registerCommand('microkernel.devUtils.convertCase', async () => {
            await this.convertCase();
        });
        this.registerCommand('microkernel.devUtils.timestampUtils', async () => {
            await this.timestampUtils();
        });
        this.registerCommand('microkernel.devUtils.generateBoilerplate', async () => {
            await this.generateBoilerplate();
        });
        this.registerCommand('microkernel.devUtils.colorUtils', async () => {
            await this.colorUtils();
        });
        this.log(interfaces_1.LogLevel.INFO, 'Utilidades de desarrollador activadas');
    }
    async onDeactivate() {
        this.log(interfaces_1.LogLevel.INFO, 'Plugin de utilidades desactivado');
    }
    async onDispose() {
        this.recentGenerations = [];
        this.log(interfaces_1.LogLevel.INFO, 'Estado de utilidades limpiado');
    }
    async getCustomStatus() {
        return {
            recentGenerationsCount: this.recentGenerations.length,
            lastGeneration: this.recentGenerations[this.recentGenerations.length - 1] || 'ninguna'
        };
    }
    /**
     * Menú principal de utilidades para desarrolladores
     */
    async showDeveloperUtilsMenu() {
        const options = [
            '$(key) Generar UUID',
            '$(encode) Encoder/Decoder Base64',
            '$(code) Formatear JSON',
            '$(shield) Generar Hash (MD5/SHA)',
            '$(symbol-case) Convertir Caso de Texto',
            '$(clock) Utilidades de Timestamp',
            '$(file-code) Generar Código Boilerplate',
            '$(symbol-color) Utilidades de Color',
            '$(history) Ver Historial de Generaciones'
        ];
        const selection = await vscode.window.showQuickPick(options, {
            placeHolder: '🛠️ Utilidades para Desarrolladores - Selecciona una herramienta'
        });
        if (!selection)
            return;
        switch (selection) {
            case '$(key) Generar UUID':
                await this.generateUUID();
                break;
            case '$(encode) Encoder/Decoder Base64':
                await this.base64Menu();
                break;
            case '$(code) Formatear JSON':
                await this.formatJSON();
                break;
            case '$(shield) Generar Hash (MD5/SHA)':
                await this.generateHash();
                break;
            case '$(symbol-case) Convertir Caso de Texto':
                await this.convertCase();
                break;
            case '$(clock) Utilidades de Timestamp':
                await this.timestampUtils();
                break;
            case '$(file-code) Generar Código Boilerplate':
                await this.generateBoilerplate();
                break;
            case '$(symbol-color) Utilidades de Color':
                await this.colorUtils();
                break;
            case '$(history) Ver Historial de Generaciones':
                await this.showHistory();
                break;
        }
    }
    /**
     * Genera UUIDs v4
     */
    async generateUUID() {
        const uuid = crypto.randomUUID();
        const choice = await vscode.window.showInformationMessage(`UUID generado: ${uuid}`, 'Copiar al Portapapeles', 'Insertar en Editor', 'Generar Otro');
        switch (choice) {
            case 'Copiar al Portapapeles':
                await vscode.env.clipboard.writeText(uuid);
                vscode.window.showInformationMessage('UUID copiado al portapapeles');
                break;
            case 'Insertar en Editor':
                await this.insertTextInEditor(uuid);
                break;
            case 'Generar Otro':
                await this.generateUUID();
                return; // No agregar al historial todavía
        }
        this.addToHistory(`UUID: ${uuid}`);
        this.log(interfaces_1.LogLevel.INFO, `UUID generado: ${uuid}`);
    }
    /**
     * Menú de Base64
     */
    async base64Menu() {
        const options = ['Codificar a Base64', 'Decodificar de Base64'];
        const selection = await vscode.window.showQuickPick(options, {
            placeHolder: 'Selecciona la operación Base64'
        });
        switch (selection) {
            case 'Codificar a Base64':
                await this.encodeBase64();
                break;
            case 'Decodificar de Base64':
                await this.decodeBase64();
                break;
        }
    }
    /**
     * Codifica texto a Base64
     */
    async encodeBase64() {
        const text = await this.getTextInput('Ingresa el texto a codificar en Base64:');
        if (!text)
            return;
        const encoded = Buffer.from(text, 'utf8').toString('base64');
        await this.showResultWithOptions(`Base64 Codificado: ${encoded}`, encoded, `Base64 Encode: ${text} → ${encoded}`);
    }
    /**
     * Decodifica texto de Base64
     */
    async decodeBase64() {
        const encoded = await this.getTextInput('Ingresa el texto Base64 a decodificar:');
        if (!encoded)
            return;
        try {
            const decoded = Buffer.from(encoded, 'base64').toString('utf8');
            await this.showResultWithOptions(`Base64 Decodificado: ${decoded}`, decoded, `Base64 Decode: ${encoded} → ${decoded}`);
        }
        catch (error) {
            vscode.window.showErrorMessage('Error: El texto no es Base64 válido');
        }
    }
    /**
     * Formatea JSON del editor o entrada
     */
    async formatJSON() {
        const editor = vscode.window.activeTextEditor;
        let jsonText;
        if (editor && !editor.selection.isEmpty) {
            jsonText = editor.document.getText(editor.selection);
        }
        else {
            const input = await this.getTextInput('Ingresa el JSON a formatear:', 'Ejemplo: {"name":"Juan","age":30}');
            if (!input)
                return;
            jsonText = input;
        }
        try {
            const parsed = JSON.parse(jsonText);
            const formatted = JSON.stringify(parsed, null, 2);
            if (editor && !editor.selection.isEmpty) {
                await editor.edit(editBuilder => {
                    editBuilder.replace(editor.selection, formatted);
                });
                vscode.window.showInformationMessage('JSON formateado en el editor');
            }
            else {
                await this.showResultWithOptions('JSON Formateado:', formatted, `JSON Format: ${jsonText.length} chars → ${formatted.length} chars`);
            }
        }
        catch (error) {
            vscode.window.showErrorMessage('Error: JSON no válido');
        }
    }
    /**
     * Genera hashes MD5 y SHA
     */
    async generateHash() {
        const text = await this.getTextInput('Ingresa el texto para generar hash:');
        if (!text)
            return;
        const algorithms = ['MD5', 'SHA1', 'SHA256', 'SHA512'];
        const algorithm = await vscode.window.showQuickPick(algorithms, {
            placeHolder: 'Selecciona el algoritmo de hash'
        });
        if (!algorithm)
            return;
        const hash = crypto.createHash(algorithm.toLowerCase()).update(text).digest('hex');
        await this.showResultWithOptions(`${algorithm} Hash: ${hash}`, hash, `${algorithm}: ${text} → ${hash}`);
    }
    /**
     * Convierte casos de texto
     */
    async convertCase() {
        const text = await this.getTextInput('Ingresa el texto a convertir:');
        if (!text)
            return;
        const cases = [
            'camelCase',
            'PascalCase',
            'snake_case',
            'kebab-case',
            'UPPER_SNAKE_CASE',
            'Title Case',
            'lowercase',
            'UPPERCASE'
        ];
        const selectedCase = await vscode.window.showQuickPick(cases, {
            placeHolder: 'Selecciona el tipo de caso'
        });
        if (!selectedCase)
            return;
        let converted;
        switch (selectedCase) {
            case 'camelCase':
                converted = this.toCamelCase(text);
                break;
            case 'PascalCase':
                converted = this.toPascalCase(text);
                break;
            case 'snake_case':
                converted = this.toSnakeCase(text);
                break;
            case 'kebab-case':
                converted = this.toKebabCase(text);
                break;
            case 'UPPER_SNAKE_CASE':
                converted = this.toSnakeCase(text).toUpperCase();
                break;
            case 'Title Case':
                converted = this.toTitleCase(text);
                break;
            case 'lowercase':
                converted = text.toLowerCase();
                break;
            case 'UPPERCASE':
                converted = text.toUpperCase();
                break;
            default:
                converted = text;
        }
        await this.showResultWithOptions(`${selectedCase}: ${converted}`, converted, `Case Convert: ${text} → ${selectedCase} → ${converted}`);
    }
    /**
     * Utilidades de timestamp
     */
    async timestampUtils() {
        const options = [
            'Timestamp Actual',
            'Convertir Timestamp a Fecha',
            'Convertir Fecha a Timestamp',
            'Timestamp en Diferentes Formatos'
        ];
        const selection = await vscode.window.showQuickPick(options, {
            placeHolder: 'Selecciona utilidad de timestamp'
        });
        const now = new Date();
        switch (selection) {
            case 'Timestamp Actual':
                const timestamp = Math.floor(now.getTime() / 1000);
                await this.showResultWithOptions(`Timestamp actual: ${timestamp}`, timestamp.toString(), `Current Timestamp: ${timestamp}`);
                break;
            case 'Convertir Timestamp a Fecha':
                const tsInput = await this.getTextInput('Ingresa el timestamp (segundos):');
                if (!tsInput)
                    return;
                const date = new Date(parseInt(tsInput) * 1000);
                const dateStr = date.toLocaleString();
                await this.showResultWithOptions(`Fecha: ${dateStr}`, dateStr, `Timestamp to Date: ${tsInput} → ${dateStr}`);
                break;
            case 'Timestamp en Diferentes Formatos':
                const formats = {
                    'Unix (segundos)': Math.floor(now.getTime() / 1000),
                    'JavaScript (milisegundos)': now.getTime(),
                    'ISO 8601': now.toISOString(),
                    'UTC': now.toUTCString(),
                    'Local': now.toLocaleString()
                };
                const formatList = Object.entries(formats)
                    .map(([format, value]) => `${format}: ${value}`)
                    .join('\n');
                await this.showResultWithOptions('Timestamp en diferentes formatos:', formatList, `Multiple Timestamp Formats Generated`);
                break;
        }
    }
    /**
     * Genera código boilerplate
     */
    async generateBoilerplate() {
        const templates = [
            'Clase TypeScript',
            'Interface TypeScript',
            'Función Arrow',
            'Constructor',
            'API Endpoint Express',
            'React Component',
            'Vue Component',
            'SQL Table'
        ];
        const template = await vscode.window.showQuickPick(templates, {
            placeHolder: 'Selecciona el tipo de código a generar'
        });
        if (!template)
            return;
        const name = await this.getTextInput(`Nombre para ${template}:`, 'MiClase');
        if (!name)
            return;
        let code;
        switch (template) {
            case 'Clase TypeScript':
                code = this.generateTypeScriptClass(name);
                break;
            case 'Interface TypeScript':
                code = this.generateTypeScriptInterface(name);
                break;
            case 'Función Arrow':
                code = this.generateArrowFunction(name);
                break;
            case 'API Endpoint Express':
                code = this.generateExpressEndpoint(name);
                break;
            case 'React Component':
                code = this.generateReactComponent(name);
                break;
            default:
                code = `// ${template} para ${name}\n// TODO: Implementar`;
        }
        await this.insertTextInEditor(code);
        this.addToHistory(`Boilerplate: ${template} - ${name}`);
    }
    /**
     * Utilidades de color
     */
    async colorUtils() {
        const options = [
            'HEX a RGB',
            'RGB a HEX',
            'Generar Paleta de Colores',
            'Color Aleatorio'
        ];
        const selection = await vscode.window.showQuickPick(options, {
            placeHolder: 'Selecciona utilidad de color'
        });
        switch (selection) {
            case 'Color Aleatorio':
                const randomColor = `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`;
                await this.showResultWithOptions(`Color aleatorio: ${randomColor}`, randomColor, `Random Color: ${randomColor}`);
                break;
        }
    }
    // --- Métodos de utilidad ---
    async getTextInput(prompt, placeholder) {
        return await vscode.window.showInputBox({
            prompt,
            placeHolder: placeholder
        });
    }
    async showResultWithOptions(message, result, historyEntry) {
        const choice = await vscode.window.showInformationMessage(message, 'Copiar', 'Insertar en Editor');
        switch (choice) {
            case 'Copiar':
                await vscode.env.clipboard.writeText(result);
                vscode.window.showInformationMessage('Copiado al portapapeles');
                break;
            case 'Insertar en Editor':
                await this.insertTextInEditor(result);
                break;
        }
        this.addToHistory(historyEntry);
        this.log(interfaces_1.LogLevel.INFO, historyEntry);
    }
    async insertTextInEditor(text) {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            await editor.edit(editBuilder => {
                editBuilder.insert(editor.selection.active, text);
            });
            vscode.window.showInformationMessage('Texto insertado en el editor');
        }
        else {
            vscode.window.showWarningMessage('No hay editor activo');
        }
    }
    addToHistory(entry) {
        this.recentGenerations.push(`[${new Date().toLocaleTimeString()}] ${entry}`);
        if (this.recentGenerations.length > this.maxHistorySize) {
            this.recentGenerations = this.recentGenerations.slice(-this.maxHistorySize);
        }
    }
    async showHistory() {
        if (this.recentGenerations.length === 0) {
            vscode.window.showInformationMessage('No hay historial');
            return;
        }
        const selection = await vscode.window.showQuickPick([...this.recentGenerations].reverse(), { placeHolder: 'Historial de generaciones' });
        if (selection) {
            vscode.window.showInformationMessage(`Entrada del historial: ${selection}`);
        }
    }
    // Conversores de caso
    toCamelCase(str) {
        return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
            return index === 0 ? word.toLowerCase() : word.toUpperCase();
        }).replace(/\s+/g, '');
    }
    toPascalCase(str) {
        return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => {
            return word.toUpperCase();
        }).replace(/\s+/g, '');
    }
    toSnakeCase(str) {
        return str.replace(/\W+/g, ' ')
            .split(/ |\B(?=[A-Z])/)
            .map(word => word.toLowerCase())
            .join('_');
    }
    toKebabCase(str) {
        return this.toSnakeCase(str).replace(/_/g, '-');
    }
    toTitleCase(str) {
        return str.replace(/\w\S*/g, (txt) => {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
    }
    // Generadores de código
    generateTypeScriptClass(name) {
        return `class ${name} {
    private _property: string;

    constructor(property: string) {
        this._property = property;
    }

    get property(): string {
        return this._property;
    }

    set property(value: string) {
        this._property = value;
    }

    public method(): void {
        // TODO: Implementar lógica
    }
}`;
    }
    generateTypeScriptInterface(name) {
        return `interface ${name} {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt?: Date;
}`;
    }
    generateArrowFunction(name) {
        return `const ${name} = (param: string): string => {
    // TODO: Implementar lógica
    return param;
};`;
    }
    generateExpressEndpoint(name) {
        const route = name.toLowerCase();
        return `// GET /${route}
app.get('/${route}', async (req: Request, res: Response) => {
    try {
        // TODO: Implementar lógica
        res.json({ message: 'Success' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});`;
    }
    generateReactComponent(name) {
        return `import React from 'react';

interface ${name}Props {
    // TODO: Definir props
}

const ${name}: React.FC<${name}Props> = (props) => {
    return (
        <div>
            <h1>${name}</h1>
            {/* TODO: Implementar componente */}
        </div>
    );
};

export default ${name};`;
    }
}
exports.DeveloperUtilsPlugin = DeveloperUtilsPlugin;
//# sourceMappingURL=developer-utils-plugin.js.map