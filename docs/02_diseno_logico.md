# Fase 2: Diseño Lógico - Modelo NoSQL (MongoDB)

## 2.1 Estrategia de Modelado

Se utiliza un enfoque **híbrido** que combina documentos independientes con datos embebidos:

| Colección | Estrategia | Justificación |
|-----------|-----------|---------------|
| `productos` | Documento independiente | Se consulta frecuentemente de forma independiente para gestión de inventario |
| `clientes` | Documento independiente | Datos maestros que pueden actualizarse sin afectar pedidos históricos |
| `pedidos` | Embebido (productos) + Referencia (cliente) | Los datos del producto en el pedido son un snapshot del momento de compra |

## 2.2 Justificación de la Denormalización

### ¿Por qué embeber productos en pedidos?
- **Rendimiento**: Evita operaciones `$lookup` (JOIN) frecuentes al consultar pedidos
- **Integridad histórica**: El precio al momento de la compra se preserva aunque el producto cambie de precio
- **Patrón de acceso**: Los pedidos casi siempre se consultan con sus productos

### ¿Por qué mantener referencia al cliente?
- **Actualización**: Si el cliente cambia de dirección o teléfono, no se necesita actualizar todos los pedidos
- **Flexibilidad**: Permite consultar todos los pedidos de un cliente eficientemente

## 2.3 Esquemas de Colecciones

### Colección: `productos`

```json
{
  "_id": ObjectId("..."),
  "id_producto": "P001",
  "nombre": "Laptop Dell Inspiron 15",
  "descripcion": "Laptop de alto rendimiento con Intel Core i7, 16GB RAM, 512GB SSD",
  "precio": 1200,
  "stock": 10,
  "categoria": "Computadoras",
  "createdAt": ISODate("2025-01-01T00:00:00Z"),
  "updatedAt": ISODate("2025-01-01T00:00:00Z")
}
```

**Validación BSON:**
- `id_producto`: string, requerido, único
- `nombre`: string, requerido
- `descripcion`: string, opcional
- `precio`: number, requerido, min: 0
- `stock`: int, requerido, min: 0
- `categoria`: string, requerido, enum: ["Computadoras", "Teléfonos", "Audio", "Accesorios", "Almacenamiento"]

### Colección: `clientes`

```json
{
  "_id": ObjectId("..."),
  "id_cliente": "C001",
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "telefono": "123456789",
  "direccion": "Av. Central 123",
  "createdAt": ISODate("2025-01-01T00:00:00Z"),
  "updatedAt": ISODate("2025-01-01T00:00:00Z")
}
```

**Validación BSON:**
- `id_cliente`: string, requerido, único
- `nombre`: string, requerido
- `correo`: string, requerido, único, formato email
- `telefono`: string, requerido
- `direccion`: string, requerido

### Colección: `pedidos` (con datos embebidos)

```json
{
  "_id": ObjectId("..."),
  "cliente_id": "C001",
  "cliente_nombre": "Juan Pérez",
  "productos": [
    {
      "id_producto": "P001",
      "nombre": "Laptop Dell Inspiron 15",
      "precio_unitario": 1200,
      "cantidad": 1
    },
    {
      "id_producto": "P012",
      "nombre": "Mouse Logitech MX Master 3S",
      "precio_unitario": 99,
      "cantidad": 1
    }
  ],
  "fecha_pedido": ISODate("2025-03-01T00:00:00Z"),
  "estado": "pendiente",
  "total": 1299,
  "createdAt": ISODate("2025-03-01T00:00:00Z"),
  "updatedAt": ISODate("2025-03-01T00:00:00Z")
}
```

**Validación BSON:**
- `cliente_id`: string, requerido
- `cliente_nombre`: string, requerido
- `productos`: array de subdocumentos, requerido, mínimo 1
  - `id_producto`: string, requerido
  - `nombre`: string, requerido
  - `cantidad`: int, requerido, min: 1
  - `precio_unitario`: number, requerido, min: 0
- `fecha_pedido`: date, default: Date.now
- `estado`: string, requerido, enum: ["pendiente", "enviado", "entregado", "cancelado"]
- `total`: number, requerido, min: 0

## 2.4 Índices Propuestos

| Colección | Campo(s) | Tipo | Propósito |
|-----------|---------|------|-----------|
| productos | id_producto | Único | Búsqueda rápida por ID |
| productos | categoria | Simple | Filtros por categoría |
| productos | nombre, descripcion | Texto | Búsqueda full-text |
| clientes | id_cliente | Único | Búsqueda rápida por ID |
| clientes | correo | Único | Unicidad de email |
| clientes | nombre | Texto | Búsqueda por nombre |
| pedidos | cliente_id | Simple | Pedidos de un cliente |
| pedidos | fecha_pedido | Descendente | Ordenamiento temporal |
| pedidos | estado + fecha_pedido | Compuesto | Filtros combinados |

## 2.5 Relaciones entre Colecciones

```
productos (independiente)     clientes (independiente)
    │                              │
    │ referencia por              │ referencia por
    │ id_producto                 │ cliente_id
    │                              │
    └──────── pedidos ─────────────┘
              (embebe productos)
              (referencia cliente)
```
