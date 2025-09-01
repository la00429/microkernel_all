# 🚀 Guía Rápida - Prueba las Utilidades de Desarrollador

## ⚡ Cómo Probar la Extensión

### 1. **Iniciar la Extensión**
```bash
# En VSCode (debe estar en el directorio microkernel)
# Presionar F5

# O desde terminal:
code . 
# Luego F5
```

### 2. **🛠️ Probar las Utilidades de Desarrollador**

Una vez que aparezca el mensaje "Microkernel inicializado", usa `Ctrl+Shift+P` y prueba:

#### **🔥 Comando Principal**
- `Demo: 🛠️ Utilidades de Desarrollador` - Menú principal con todas las herramientas

#### **⚡ Comandos Directos Súper Útiles**

##### **🎯 UUID Generator**
- `DevUtils: Generar UUID`
- Genera UUIDs únicos que puedes copiar o insertar directamente

##### **🔒 Base64 Encoder/Decoder**
- `DevUtils: Codificar Base64`
- Convierte texto a Base64 (útil para APIs, tokens, etc.)

##### **📄 JSON Formatter**
- `DevUtils: Formatear JSON`
- Formatea JSON mal formateado (súper útil cuando trabajas con APIs)

##### **🔐 Hash Generator**
- `DevUtils: Generar Hash`
- Crea hashes MD5, SHA1, SHA256, SHA512

##### **📝 Case Converter**
- `DevUtils: Convertir Caso`
- Convierte entre camelCase, snake_case, kebab-case, etc.

##### **⏰ Timestamp Utils**
- `DevUtils: Timestamp Utils`
- Convierte timestamps, fechas, obtiene timestamp actual

##### **🏗️ Code Generator**
- `DevUtils: Generar Código`
- Genera clases, interfaces, funciones, componentes React

## 🎯 Casos de Uso Reales

### **Ejemplo 1: Generar UUID para Base de Datos**
1. `Ctrl+Shift+P` → `DevUtils: Generar UUID`
2. Copia el UUID generado
3. Úsalo como ID único en tu código

### **Ejemplo 2: Formatear JSON de API**
1. Copia un JSON mal formateado de una respuesta de API
2. `Ctrl+Shift+P` → `DevUtils: Formatear JSON`
3. Pega el JSON y obtienes una versión formateada

### **Ejemplo 3: Convertir Variables**
1. Tienes `user_name` y necesitas `userName`
2. `Ctrl+Shift+P` → `DevUtils: Convertir Caso`
3. Convierte entre diferentes formatos

### **Ejemplo 4: Generar Código Boilerplate**
1. `Ctrl+Shift+P` → `DevUtils: Generar Código`
2. Selecciona "Clase TypeScript"
3. Ingresa el nombre y obtienes la estructura completa

### **Ejemplo 5: Hash para Passwords (Testing)**
1. `Ctrl+Shift+P` → `DevUtils: Generar Hash`
2. Ingresa texto y selecciona SHA256
3. Obtienes hash para testing

## 🔥 Flujo de Demostración

### **Para Exposición (2 minutos):**

1. **Mostrar problema real**: 
   - "Necesito un UUID para mi base de datos"
   - "Este JSON está todo en una línea"
   - "Necesito convertir snake_case a camelCase"

2. **Demostrar solución**:
   - `Ctrl+Shift+P` → `Demo: 🛠️ Utilidades de Desarrollador`
   - Mostrar el menú con todas las opciones
   - Generar UUID y copiarlo
   - Formatear JSON en tiempo real
   - Convertir casos de texto

3. **Mostrar flexibilidad**:
   - Comando directo: `DevUtils: Generar UUID`
   - Insertar en editor vs copiar al portapapeles
   - Historial de generaciones

## 💡 Por qué es Útil

### **🚀 Problemas Reales que Resuelve:**
- ✅ Generar IDs únicos para desarrollos
- ✅ Decodificar tokens Base64 de APIs
- ✅ Formatear JSON de respuestas de servicios
- ✅ Crear hashes para testing de seguridad
- ✅ Convertir nomenclaturas entre proyectos
- ✅ Obtener timestamps para logs y eventos
- ✅ Generar código boilerplate rápidamente

### **⚡ Ventajas vs Herramientas Online:**
- ✅ Directo en tu editor
- ✅ No necesitas cambiar de ventana
- ✅ Historial de lo que generas
- ✅ Inserción directa en código
- ✅ Sin conexión a internet
- ✅ Privacidad (no envías datos afuera)

## 🎪 Script de Demo (30 segundos)

*"Imagina que estás programando y necesitas un UUID para tu modelo de base de datos..."*

1. `Ctrl+Shift+P` → `DevUtils: Generar UUID`
2. **¡BOOM!** → UUID generado instantáneamente
3. Click "Insertar en Editor" → Se inserta donde está tu cursor

*"¿Recibiste un JSON horrible de una API?"*

1. Copiar JSON mal formateado
2. `Ctrl+Shift+P` → `DevUtils: Formatear JSON` 
3. **¡BOOM!** → JSON perfectamente formateado

*"¿Necesitas convertir 'user_name' a 'userName'?"*

1. `Ctrl+Shift+P` → `DevUtils: Convertir Caso`
2. Escribe "user_name", selecciona "camelCase"
3. **¡BOOM!** → "userName"

## 🏆 Impacto

**Antes**: Ir a 5 sitios web diferentes, copiar, pegar, formatear manualmente

**Después**: Todo directo en VSCode, sin salir del contexto de programación

---

**🎯 Esto SÍ es útil para programadores reales. ¡Mucho mejor que una calculadora! 🔥** 