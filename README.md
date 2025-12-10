# 📦 Inventario de Despensa

Aplicación web para gestionar el inventario de tu despensa con funcionalidades avanzadas de edición y sincronización.

## ✨ Características

- ✅ CRUD completo (Crear, Leer, Actualizar, Eliminar)
- 💾 Persistencia local con localStorage
- 🔍 Búsqueda en tiempo real por producto
- 📊 Visualización en tabla con edición inline
- 📤 Exportar/Importar datos en JSON
- 📱 PWA - Instalar como app en móvil
- 🔄 Sincronización automática cantidad ↔ estado
- ✏️ Edición rápida con doble click
- ➕➖ Botones +/- para cantidad
- ✔️ Columna "Comprar" con checkbox

## 🚀 Uso

Simplemente abre `main.html` en tu navegador o accede a la versión online:

**[https://tuusuario.github.io/ProyectoDespensa/main.html]()**

### Instalar como App (PWA)

En móvil, abre la página y selecciona "Añadir a pantalla de inicio" desde el menú del navegador.

## 📁 Estructura

```
ProyectoDespensa/
├── main.html          # Interfaz principal
├── script.js          # Lógica de la aplicación
├── manifest.json      # Configuración PWA
├── sw.js              # Service Worker (funciona offline)
├── server.py          # Servidor local opcional
└── README.md          # Este archivo
```

## 🛠️ Tecnologías

- HTML5 / CSS3
- JavaScript vanilla (sin frameworks)
- localStorage API
- Service Workers (PWA)
- File API (import/export)

## 📝 Licencia

Proyecto personal - Uso libre
