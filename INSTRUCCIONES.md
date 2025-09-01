# 🚀 Instrucciones Rápidas - Extensión Microkernel

## ⚡ Inicio Rápido

### 1. 📦 Preparar el Entorno
```bash
# Navegar al directorio del proyecto
cd microkernel

# Instalar dependencias
npm install

# Compilar TypeScript
npm run compile
```

### 2. 🧪 Probar la Extensión

**Opción A: Usar F5 (Recomendado)**
1. Abrir VSCode en este directorio
2. Presionar `F5`
3. Se abrirá una nueva ventana con la extensión cargada

**Opción B: Terminal**
```bash
# Compilar en modo watch (auto-recompila)
npm run watch

# En otra terminal, abrir VSCode para pruebas
code --extensionDevelopmentPath=. --new-window
```

### 3. 🎯 Comandos para Demostrar

Una vez que la extensión esté cargada, usar `Ctrl+Shift+P` y buscar:

#### 🔧 **Comandos del Microkernel**
- `Microkernel: Mostrar Información` - 📊 Arquitectura y estadísticas
- `Microkernel: Listar Plugins` - 📋 Plugins registrados
- `Microkernel: Cargar Plugin` - ➕ Gestión de plugins
- `Microkernel: Descargar Plugin` - ➖ Remover plugins

#### 🧮 **Plugin Calculadora**
- `Demo: Calculadora` - 🧮 Interfaz principal
- Prueba las operaciones matemáticas
- Ve el historial de cálculos
- Observa la comunicación via eventos

### 4. 📊 Logs y Debug

**Ver logs del sistema:**
1. Abrir panel "OUTPUT" (`Ctrl+Shift+U`)
2. Seleccionar "Microkernel" en el dropdown
3. Observar la actividad del sistema

**Consola de desarrollo:**
1. `Help > Toggle Developer Tools`
2. Pestaña "Console"
3. Ver logs detallados del kernel

## 🎪 Para la Exposición

### 📖 **Puntos Clave a Mostrar**

1. **🏗️ Arquitectura Modular**
   - Kernel mínimo vs plugins específicos
   - Separación clara de responsabilidades

2. **🔌 Plugin System**
   - Carga/descarga dinámica
   - Interfaz común (IPlugin)
   - Gestión automática del ciclo de vida

3. **📡 Comunicación Desacoplada**
   - Sistema de eventos
   - No dependencias directas
   - Comunicación asíncrona

4. **⚙️ Gestión Centralizada**
   - Logging unificado
   - Configuración global
   - Manejo de errores

### 🎯 **Flujo de Demostración**

1. **Mostrar código**: `src/core/interfaces.ts` - Contratos
2. **Explicar kernel**: `src/core/kernel.ts` - Núcleo
3. **Plugin ejemplo**: `src/plugins/calculator-plugin.ts`
4. **Demostrar en vivo**: Usar comandos de la extensión
5. **Logs en tiempo real**: Mostrar actividad en output

### 💡 **Conceptos a Destacar**

- **Modularidad**: Cada plugin es independiente
- **Extensibilidad**: Fácil agregar funcionalidades
- **Mantenibilidad**: Cambios localizados
- **Robustez**: Fallos aislados
- **Escalabilidad**: Carga bajo demanda

## 🐛 Troubleshooting

### ❌ **Problemas Comunes**

**Error de compilación:**
```bash
# Limpiar y recompilar
rm -rf out/
npm run compile
```

**Extensión no aparece:**
```bash
# Verificar que está en el directorio correcto
pwd  # Debe mostrar /path/to/microkernel

# Verificar package.json
cat package.json | grep "microkernel-example"
```

**Comandos no funcionan:**
1. Verificar que la extensión se activó correctamente
2. Revisar logs en OUTPUT > Microkernel
3. Recargar ventana: `Ctrl+Shift+P` > "Reload Window"

### 🔄 **Reiniciar Todo**
```bash
# Matar VSCode
pkill code

# Limpiar compilación
rm -rf out/

# Recompilar
npm run compile

# Abrir de nuevo
code .
```

## 📚 Archivos Importantes

- `README.md` - Documentación completa
- `docs/arquitectura-microkernel.md` - Diagramas detallados
- `src/extension.ts` - Punto de entrada
- `src/core/` - Núcleo del microkernel
- `src/plugins/` - Plugins de ejemplo

---

**🎯 ¡Listo para la exposición! La extensión demuestra efectivamente el patrón microkernel en acción.** 