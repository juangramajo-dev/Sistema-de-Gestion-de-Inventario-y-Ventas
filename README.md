# 🏪 TechStore - Sistema de Gestión de Inventario y Ventas

Sistema integral para gestionar inventario, ventas y clientes de una tienda de productos electrónicos. Desarrollado con **Next.js** y **MongoDB**.

## 🛠️ Tecnologías

- **Frontend**: Next.js 15 (App Router), React 19
- **Backend**: Next.js API Routes
- **Base de datos**: MongoDB (local) + Mongoose ODM
- **Gráficos**: Chart.js + react-chartjs-2
- **Estilos**: CSS puro con variables CSS y glassmorphism

## 📋 Requisitos

- Node.js v18+
- MongoDB Server (Community Edition)
- MongoDB Compass (interfaz gráfica)

## 🚀 Instalación y Ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Verificar que MongoDB esté corriendo
# La cadena de conexión está en .env.local: mongodb://localhost:27017/tienda_electronica

# 3. Iniciar el servidor de desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## 📊 Poblar la Base de Datos

Al abrir la aplicación por primera vez, el Dashboard mostrará un botón **"🚀 Cargar Datos de Prueba"** que insertará:
- 18 productos en 5 categorías
- 10 clientes
- 15 pedidos distribuidos en 6 meses

## 📁 Estructura del Proyecto

```
tienda-electronica/
├── docs/                  # Documentación académica
├── scripts/               # Scripts MongoDB para Compass
├── informes/              # Scripts de informes para Compass
├── src/
│   ├── app/               # Páginas y API Routes
│   ├── components/        # Componentes React
│   └── lib/               # Modelos y utilidades
└── README.md
```

## 📖 Fases del Proyecto

| Fase | Descripción | Archivos |
|------|-------------|----------|
| 1 | Diseño Conceptual (E-R) | `docs/01_diseno_conceptual.md` |
| 2 | Diseño Lógico (NoSQL) | `docs/02_diseno_logico.md` |
| 3 | Implementación | `scripts/01-07`, API Routes, Frontend |
| 4 | Consultas e Informes | `scripts/04`, `informes/`, Página Informes |
| 5 | Mantenimiento | `scripts/07` |

## 🖥️ Scripts MongoDB para Compass

Los scripts en `scripts/` e `informes/` se pueden ejecutar en MongoDB Compass (pestaña Mongosh):

1. `01_crear_colecciones.js` - Crear colecciones con validación
2. `02_insertar_datos.js` - Insertar datos de prueba
3. `03_operaciones_crud.js` - Demostrar operaciones CRUD
4. `04_consultas_avanzadas.js` - Consultas con agregaciones
5. `05_indices_optimizacion.js` - Crear índices y analizar rendimiento
6. `06_gestion_inventario.js` - Gestión automática de stock
7. `07_mantenimiento_seguridad.js` - Respaldo y verificación
