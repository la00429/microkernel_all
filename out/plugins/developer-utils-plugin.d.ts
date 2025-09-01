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
import { BasePlugin } from '../core/base-plugin';
/**
 * Plugin con herramientas útiles para desarrolladores
 */
export declare class DeveloperUtilsPlugin extends BasePlugin {
    private recentGenerations;
    private maxHistorySize;
    constructor();
    protected onActivate(): Promise<void>;
    protected onDeactivate(): Promise<void>;
    protected onDispose(): Promise<void>;
    protected getCustomStatus(): Promise<{
        [key: string]: any;
    }>;
    /**
     * Menú principal de utilidades para desarrolladores
     */
    private showDeveloperUtilsMenu;
    /**
     * Genera UUIDs v4
     */
    private generateUUID;
    /**
     * Menú de Base64
     */
    private base64Menu;
    /**
     * Codifica texto a Base64
     */
    private encodeBase64;
    /**
     * Decodifica texto de Base64
     */
    private decodeBase64;
    /**
     * Formatea JSON del editor o entrada
     */
    private formatJSON;
    /**
     * Genera hashes MD5 y SHA
     */
    private generateHash;
    /**
     * Convierte casos de texto
     */
    private convertCase;
    /**
     * Utilidades de timestamp
     */
    private timestampUtils;
    /**
     * Genera código boilerplate
     */
    private generateBoilerplate;
    /**
     * Utilidades de color
     */
    private colorUtils;
    private getTextInput;
    private showResultWithOptions;
    private insertTextInEditor;
    private addToHistory;
    private showHistory;
    private toCamelCase;
    private toPascalCase;
    private toSnakeCase;
    private toKebabCase;
    private toTitleCase;
    private generateTypeScriptClass;
    private generateTypeScriptInterface;
    private generateArrowFunction;
    private generateExpressEndpoint;
    private generateReactComponent;
}
//# sourceMappingURL=developer-utils-plugin.d.ts.map