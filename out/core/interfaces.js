"use strict";
/**
 * Interfaces principales del Microkernel
 *
 * Este archivo define la arquitectura fundamental del microkernel:
 * - IPlugin: Interfaz que deben implementar todos los plugins
 * - IKernel: Interfaz del núcleo del sistema
 * - IEventBus: Sistema de comunicación entre componentes
 * - PluginMetadata: Información descriptiva de cada plugin
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogLevel = exports.PluginState = void 0;
/**
 * Estados posibles de un plugin
 */
var PluginState;
(function (PluginState) {
    PluginState["INACTIVE"] = "inactive";
    PluginState["LOADING"] = "loading";
    PluginState["ACTIVE"] = "active";
    PluginState["ERROR"] = "error";
    PluginState["UNLOADING"] = "unloading"; // Plugin en proceso de descarga
})(PluginState = exports.PluginState || (exports.PluginState = {}));
/**
 * Niveles de logging del sistema
 */
var LogLevel;
(function (LogLevel) {
    LogLevel["DEBUG"] = "debug";
    LogLevel["INFO"] = "info";
    LogLevel["WARN"] = "warn";
    LogLevel["ERROR"] = "error";
})(LogLevel = exports.LogLevel || (exports.LogLevel = {}));
//# sourceMappingURL=interfaces.js.map