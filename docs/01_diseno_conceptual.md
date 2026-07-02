# Fase 1: Diseño Conceptual - Modelo Entidad-Relación

## 1.1 Descripción del Sistema

El sistema de gestión de inventario y ventas para una tienda electrónica permite:
- Gestionar un catálogo de productos electrónicos
- Administrar información de clientes
- Registrar y dar seguimiento a pedidos
- Controlar el inventario automáticamente
- Generar informes de ventas

## 1.2 Identificación de Entidades

### Producto
Representa cada artículo disponible en la tienda.

| Atributo | Tipo | Restricción |
|----------|------|-------------|
| **id_producto** (PK) | String | Único, obligatorio |
| nombre | String | Obligatorio |
| descripcion | String | Opcional |
| precio | Decimal | Obligatorio, ≥ 0 |
| stock | Entero | Obligatorio, ≥ 0 |
| categoria | String | Obligatorio, valores permitidos: Computadoras, Teléfonos, Audio, Accesorios, Almacenamiento |

### Cliente
Representa cada persona registrada en el sistema.

| Atributo | Tipo | Restricción |
|----------|------|-------------|
| **id_cliente** (PK) | String | Único, obligatorio |
| nombre | String | Obligatorio |
| correo | String | Único, obligatorio, formato email |
| telefono | String | Obligatorio |
| direccion | String | Obligatorio |

### Pedido
Representa una transacción de compra.

| Atributo | Tipo | Restricción |
|----------|------|-------------|
| **id_pedido** (PK) | ObjectId | Generado automáticamente |
| cliente_id (FK) | String | Obligatorio, referencia a Cliente |
| fecha_pedido | Date | Obligatorio, default: fecha actual |
| estado | String | Obligatorio, valores: pendiente, enviado, entregado, cancelado |
| total | Decimal | Obligatorio, ≥ 0 |

### DetallePedido
Representa cada línea de producto dentro de un pedido.

| Atributo | Tipo | Restricción |
|----------|------|-------------|
| **id_pedido** (FK) | ObjectId | Referencia a Pedido |
| **id_producto** (FK) | String | Referencia a Producto |
| cantidad | Entero | Obligatorio, ≥ 1 |
| precio_unitario | Decimal | Obligatorio, ≥ 0 |

## 1.3 Relaciones

| Relación | Entidades | Cardinalidad | Descripción |
|----------|-----------|-------------|-------------|
| Realiza | Cliente → Pedido | 1:N | Un cliente puede realizar muchos pedidos |
| Contiene | Pedido → DetallePedido | 1:N | Un pedido contiene uno o más detalles |
| Incluido_en | Producto → DetallePedido | 1:N | Un producto puede aparecer en muchos detalles de pedidos |

## 1.4 Diagrama Entidad-Relación

```
┌─────────────────────┐       ┌─────────────────────┐
│      CLIENTE         │       │      PRODUCTO        │
├─────────────────────┤       ├─────────────────────┤
│ PK id_cliente       │       │ PK id_producto      │
│    nombre           │       │    nombre           │
│    correo (unique)  │       │    descripcion      │
│    telefono         │       │    precio           │
│    direccion        │       │    stock            │
└────────┬────────────┘       │    categoria        │
         │                    └────────┬────────────┘
         │ 1:N                         │ 1:N
         │                             │
┌────────▼────────────┐       ┌────────▼────────────┐
│      PEDIDO          │       │  DETALLE_PEDIDO     │
├─────────────────────┤       ├─────────────────────┤
│ PK id_pedido        │──1:N──│ FK id_pedido        │
│ FK cliente_id       │       │ FK id_producto      │
│    fecha_pedido     │       │    cantidad         │
│    estado           │       │    precio_unitario  │
│    total            │       └─────────────────────┘
└─────────────────────┘
```

## 1.5 Restricciones de Integridad

1. **Integridad de entidad**: Cada entidad tiene una clave primaria única.
2. **Integridad referencial**: Los FK en Pedido y DetallePedido deben corresponder a registros existentes.
3. **Restricciones de dominio**:
   - El precio y stock no pueden ser negativos.
   - El estado del pedido solo puede ser: pendiente, enviado, entregado, cancelado.
   - La categoría del producto solo puede ser una de las 5 definidas.
   - El correo debe tener formato válido de email.
4. **Regla de negocio**: Al crear un pedido, se debe verificar que el stock sea suficiente y decrementarlo automáticamente.
