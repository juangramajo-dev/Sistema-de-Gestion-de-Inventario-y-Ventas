// =====================================================
// Script 03: Operaciones CRUD
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

// ===== CREATE (Insertar) =====

// Insertar un solo producto
print("--- CREATE: insertOne ---");
db.productos.insertOne({
  id_producto: "P019",
  nombre: "Monitor LG UltraWide 34\"",
  descripcion: "Monitor ultrawide 34 pulgadas, resolución WQHD",
  precio: 449,
  stock: NumberInt(8),
  categoria: "Accesorios"
});
print("✅ Producto P019 insertado");

// Insertar múltiples clientes
print("--- CREATE: insertMany ---");
db.clientes.insertMany([
  { id_cliente: "C011", nombre: "Patricia Gómez", correo: "patricia@example.com", telefono: "555111222", direccion: "Av. Constitución 456" },
  { id_cliente: "C012", nombre: "Fernando Ruiz", correo: "fernando@example.com", telefono: "555333444", direccion: "Calle Madero 789" },
]);
print("✅ 2 clientes insertados");


// ===== READ (Consultar) =====

// Consultar todos los productos
print("\n--- READ: find() - Todos los productos ---");
db.productos.find().forEach(p => print(`  ${p.id_producto}: ${p.nombre} - $${p.precio}`));

// Consultar con filtro
print("\n--- READ: find() con filtro - Productos de Audio ---");
db.productos.find({ categoria: "Audio" }).forEach(p => print(`  ${p.nombre} - $${p.precio}`));

// Consultar un solo documento
print("\n--- READ: findOne() - Producto P001 ---");
const prod = db.productos.findOne({ id_producto: "P001" });
print(`  ${prod.nombre}: $${prod.precio}, Stock: ${prod.stock}`);

// Consultar con proyección (solo ciertos campos)
print("\n--- READ: find() con proyección ---");
db.productos.find(
  { categoria: "Computadoras" },
  { nombre: 1, precio: 1, stock: 1, _id: 0 }
).forEach(p => print(`  ${p.nombre}: $${p.precio} (${p.stock} uds)`));

// Consultar con ordenamiento
print("\n--- READ: find() ordenado por precio descendente ---");
db.productos.find().sort({ precio: -1 }).limit(5).forEach(p => 
  print(`  ${p.nombre}: $${p.precio}`)
);

// Consultar con operadores
print("\n--- READ: find() - Productos con precio > $500 ---");
db.productos.find({ precio: { $gt: 500 } }).forEach(p => 
  print(`  ${p.nombre}: $${p.precio}`)
);

// Contar documentos
print("\n--- READ: countDocuments() ---");
const totalProductos = db.productos.countDocuments();
const totalClientes = db.clientes.countDocuments();
const totalPedidos = db.pedidos.countDocuments();
print(`  Productos: ${totalProductos}, Clientes: ${totalClientes}, Pedidos: ${totalPedidos}`);


// ===== UPDATE (Actualizar) =====

// Actualizar un solo documento
print("\n--- UPDATE: updateOne() - Actualizar precio ---");
db.productos.updateOne(
  { id_producto: "P001" },
  { $set: { precio: 1150 } }
);
print("✅ Precio de P001 actualizado a $1150");

// Actualizar múltiples documentos
print("\n--- UPDATE: updateMany() - 10% descuento en Audio ---");
db.productos.updateMany(
  { categoria: "Audio" },
  { $mul: { precio: 0.9 } }
);
print("✅ 10% de descuento aplicado a todos los productos de Audio");

// Usar $inc para incrementar/decrementar
print("\n--- UPDATE: $inc - Agregar 5 unidades de stock a P001 ---");
db.productos.updateOne(
  { id_producto: "P001" },
  { $inc: { stock: NumberInt(5) } }
);
print("✅ Stock de P001 incrementado en 5");

// Actualizar estado de pedido
print("\n--- UPDATE: updateOne() - Cambiar estado de pedido ---");
const pedido = db.pedidos.findOne({ estado: "pendiente" });
if (pedido) {
  db.pedidos.updateOne(
    { _id: pedido._id },
    { $set: { estado: "enviado" } }
  );
  print(`✅ Pedido ${pedido._id} actualizado a 'enviado'`);
}


// ===== DELETE (Eliminar) =====

// Eliminar un solo documento
print("\n--- DELETE: deleteOne() ---");
db.productos.deleteOne({ id_producto: "P019" });
print("✅ Producto P019 eliminado");

// Eliminar múltiples documentos
print("\n--- DELETE: deleteMany() ---");
db.clientes.deleteMany({ id_cliente: { $in: ["C011", "C012"] } });
print("✅ Clientes C011 y C012 eliminados");

print("\n✅ Todas las operaciones CRUD ejecutadas correctamente");
