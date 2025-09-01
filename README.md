# 🔧 Extensión Microkernel para VSCode

## 📋 Demostración del Patrón Arquitectónico Microkernel

Esta extensión de VSCode implementa y demuestra el **patrón arquitectónico microkernel**, mostrando cómo construir sistemas modulares y extensibles.

## 🎯 ¿Qué es un Microkernel?

El **microkernel** es un patrón arquitectónico que divide un sistema en dos componentes principales:

### 🏗️ Componentes Principales

#### 1. **Núcleo Mínimo (Kernel)**
- Proporciona **solo los servicios esenciales**
- Gestiona el ciclo de vida de plugins
- Facilita la comunicación entre componentes
- Mantiene servicios básicos (logging, eventos, configuración)

#### 2. **Plugins/Módulos**
- Implementan **funcionalidades específicas**
- Son **independientes** entre sí
- Se pueden **cargar/descargar dinámicamente**
- Comunican a través del kernel

### ⚡ Ventajas del Microkernel

- **🔧 Modularidad Extrema**: Cada funcionalidad es un módulo independiente
- **🚀 Extensibilidad**: Fácil agregar nuevas funcionalidades
- **🛠️ Mantenimiento**: Cambios localizados, menor impacto
- **🛡️ Tolerancia a Fallos**: Fallo en un plugin no afecta el sistema
- **🔄 Flexibilidad**: Cargar solo las funcionalidades necesarias

## 🏛️ Arquitectura de la Demostración

```
📦 Microkernel VSCode Extension
├── 🏗️ Core (Kernel)
│   ├── Kernel.ts           # Núcleo principal
│   ├── EventBus.ts         # Sistema de comunicación
│   ├── BasePlugin.ts       # Clase base para plugins
│   └── Interfaces.ts       # Contratos del sistema
│
└── 🔌 Plugins
    └── CalculatorPlugin.ts  # Plugin de ejemplo
```

### 🔄 Flujo de Funcionamiento

```mermaid
graph TD
    A[Extensión VSCode] --> B[Kernel]
    B --> C[EventBus]
    B --> D[Plugin Manager]
    D --> E[Calculator Plugin]
    E --> F[Commands]
    E --> C
    C --> G[Other Plugins]
```

## 🚀 Instalación y Uso

### 📦 Compilar la Extensión

```bash
# Instalar dependencias
npm install

# Compilar TypeScript
npm run compile

# En modo desarrollo (auto-recompila)
npm run watch
```

### 🧪 Probar en VSCode

1. Presiona `F5` para abrir una nueva ventana de VSCode con la extensión
2. Abre la paleta de comandos (`Ctrl+Shift+P`)
3. Busca comandos que inicien con `"Microkernel"`

### 📋 Comandos Disponibles

#### 🔧 Gestión del Microkernel
- `Microkernel: Mostrar Información` - Información del sistema
- `Microkernel: Listar Plugins` - Ver plugins registrados
- `Microkernel: Cargar Plugin` - Gestión de plugins
- `Microkernel: Descargar Plugin` - Remover plugins

#### 🧮 Plugin Calculadora
- `Demo: Calculadora` - Interfaz principal
- Operaciones: suma, resta, multiplicación, división
- Historial de operaciones
- Comunicación via eventos

## 💡 Conceptos Demostrados

### 1. **Separación de Responsabilidades**
```typescript
// El kernel solo gestiona, no implementa funcionalidades
class Kernel implements IKernel {
    registerPlugin(plugin: IPlugin): Promise<void>
    unregisterPlugin(pluginId: string): Promise<void>
    emitEvent(event: KernelEvent): Promise<void>
}
```

### 2. **Interfaz Común para Plugins**
```typescript
// Todos los plugins implementan la misma interfaz
interface IPlugin {
    initialize(kernel: IKernel): Promise<void>
    activate(): Promise<void>
    deactivate(): Promise<void>
    dispose(): Promise<void>
}
```

### 3. **Comunicación Desacoplada**
```typescript
// Los plugins se comunican via eventos, no directamente
await this.kernel.emitEvent({
    type: 'calculator.calculation-completed',
    source: 'calculator',
    data: { result: 42 }
});
```

### 4. **Carga Dinámica**
```typescript
// Plugins se pueden cargar/descargar en tiempo de ejecución
await kernel.registerPlugin(new CalculatorPlugin());
await kernel.unregisterPlugin('calculator');
```

## 🏗️ Estructura del Código

### 📁 `/src/core/` - Núcleo del Microkernel

- **`interfaces.ts`**: Define contratos y tipos
- **`kernel.ts`**: Implementación del núcleo principal
- **`event-bus.ts`**: Sistema de eventos Publisher-Subscriber
- **`base-plugin.ts`**: Clase base que simplifica crear plugins

### 📁 `/src/plugins/` - Plugins del Sistema

- **`calculator-plugin.ts`**: Plugin de ejemplo completamente funcional

### 📁 `/src/` - Punto de Entrada

- **`extension.ts`**: Inicialización de la extensión VSCode
