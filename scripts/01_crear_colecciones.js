// =====================================================
// Script 01: Creación de Colecciones con Validación
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

// Seleccionar o crear la base de datos
use("tienda_electronica");

// ===== Colección: productos =====
db.createCollection("productos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["id_producto", "nombre", "precio", "stock", "categoria"],
      properties: {
        id_producto: {
          bsonType: "string",
          description: "Identificador único del producto - obligatorio"
        },
        nombre: {
          bsonType: "string",
          description: "Nombre del producto - obligatorio"
        },
        descripcion: {
          bsonType: "string",
          description: "Descripción del producto - opcional"
        },
        precio: {
          bsonType: "number",
          minimum: 0,
          description: "Precio del producto - obligatorio, no negativo"
        },
        stock: {
          bsonType: "int",
          minimum: 0,
          description: "Cantidad en stock - obligatorio, no negativo"
        },
        categoria: {
          bsonType: "string",
          enum: ["Computadoras", "Teléfonos", "Audio", "Accesorios", "Almacenamiento"],
          description: "Categoría del producto - obligatorio"
        }
      }
    }
  }
});

print("✅ Colección 'productos' creada con validación de esquema");

// ===== Colección: clientes =====
db.createCollection("clientes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["id_cliente", "nombre", "correo", "telefono", "direccion"],
      properties: {
        id_cliente: {
          bsonType: "string",
          description: "Identificador único del cliente - obligatorio"
        },
        nombre: {
          bsonType: "string",
          description: "Nombre completo del cliente - obligatorio"
        },
        correo: {
          bsonType: "string",
          pattern: "^\\S+@\\S+\\.\\S+$",
          description: "Correo electrónico válido - obligatorio"
        },
        telefono: {
          bsonType: "string",
          description: "Número de teléfono - obligatorio"
        },
        direccion: {
          bsonType: "string",
          description: "Dirección del cliente - obligatorio"
        }
      }
    }
  }
});

print("✅ Colección 'clientes' creada con validación de esquema");

// ===== Colección: pedidos =====
db.createCollection("pedidos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["cliente_id", "productos", "fecha_pedido", "estado", "total"],
      properties: {
        cliente_id: {
          bsonType: "string",
          description: "ID del cliente que realizó el pedido"
        },
        cliente_nombre: {
          bsonType: "string",
          description: "Nombre del cliente"
        },
        productos: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["id_producto", "nombre", "cantidad", "precio_unitario"],
            properties: {
              id_producto: { bsonType: "string" },
              nombre: { bsonType: "string" },
              cantidad: { bsonType: "int", minimum: 1 },
              precio_unitario: { bsonType: "number", minimum: 0 }
            }
          },
          description: "Lista de productos del pedido - mínimo 1"
        },
        fecha_pedido: {
          bsonType: "date",
          description: "Fecha del pedido"
        },
        estado: {
          bsonType: "string",
          enum: ["pendiente", "enviado", "entregado", "cancelado"],
          description: "Estado del pedido"
        },
        total: {
          bsonType: "number",
          minimum: 0,
          description: "Total del pedido"
        }
      }
    }
  }
});

print("✅ Colección 'pedidos' creada con validación de esquema");
print("✅ Base de datos 'tienda_electronica' configurada correctamente");
