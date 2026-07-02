// =====================================================
// Script 06: Gestión de Inventario
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

// ===== Función: Registrar Pedido con Actualización de Stock =====

function registrarPedido(clienteId, productosCompra) {
  print(`\n--- Procesando pedido para cliente ${clienteId} ---`);

  // 1. Verificar que el cliente existe
  const cliente = db.clientes.findOne({ id_cliente: clienteId });
  if (!cliente) {
    print(`❌ Error: Cliente ${clienteId} no encontrado`);
    return null;
  }

  // 2. Validar stock disponible para cada producto
  let total = 0;
  const productosDetalle = [];

  for (const item of productosCompra) {
    const producto = db.productos.findOne({ id_producto: item.id_producto });

    if (!producto) {
      print(`❌ Error: Producto ${item.id_producto} no encontrado`);
      return null;
    }

    if (producto.stock < item.cantidad) {
      print(`❌ Error: Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}, Solicitado: ${item.cantidad}`);
      return null;
    }

    productosDetalle.push({
      id_producto: producto.id_producto,
      nombre: producto.nombre,
      cantidad: NumberInt(item.cantidad),
      precio_unitario: producto.precio
    });

    total += producto.precio * item.cantidad;
  }

  // 3. Crear el pedido
  const pedido = {
    cliente_id: clienteId,
    cliente_nombre: cliente.nombre,
    productos: productosDetalle,
    fecha_pedido: new Date(),
    estado: "pendiente",
    total: total
  };

  const resultado = db.pedidos.insertOne(pedido);
  print(`✅ Pedido creado: ${resultado.insertedId}`);

  // 4. Actualizar stock de cada producto
  for (const item of productosCompra) {
    db.productos.updateOne(
      { id_producto: item.id_producto },
      { $inc: { stock: -item.cantidad } }
    );
    print(`  📦 Stock de ${item.id_producto} decrementado en ${item.cantidad}`);
  }

  print(`💰 Total del pedido: $${total}`);
  return resultado.insertedId;
}


// ===== Función: Cancelar Pedido y Restaurar Stock =====

function cancelarPedido(pedidoId) {
  print(`\n--- Cancelando pedido ${pedidoId} ---`);

  const pedido = db.pedidos.findOne({ _id: pedidoId });

  if (!pedido) {
    print("❌ Error: Pedido no encontrado");
    return false;
  }

  if (pedido.estado === "cancelado") {
    print("⚠️ El pedido ya estaba cancelado");
    return false;
  }

  // Restaurar stock
  for (const item of pedido.productos) {
    db.productos.updateOne(
      { id_producto: item.id_producto },
      { $inc: { stock: item.cantidad } }
    );
    print(`  📦 Stock de ${item.id_producto} restaurado (+${item.cantidad})`);
  }

  // Actualizar estado
  db.pedidos.updateOne(
    { _id: pedidoId },
    { $set: { estado: "cancelado" } }
  );

  print("✅ Pedido cancelado y stock restaurado");
  return true;
}


// ===== Función: Consultar Stock Bajo =====

function alertaStockBajo(umbral) {
  print(`\n--- Productos con stock ≤ ${umbral} ---`);
  const productos = db.productos.find({ stock: { $lte: umbral } }).sort({ stock: 1 }).toArray();

  if (productos.length === 0) {
    print("  ✅ No hay productos con bajo stock");
  } else {
    productos.forEach(p => {
      const estado = p.stock === 0 ? "🔴 AGOTADO" : "⚠️ BAJO";
      print(`  ${estado} ${p.id_producto}: ${p.nombre} - Stock: ${p.stock}`);
    });
  }

  return productos;
}


// ===== Demostración =====

// 1. Verificar stock actual
print("=== ESTADO INICIAL DEL INVENTARIO ===");
alertaStockBajo(5);

// 2. Registrar un nuevo pedido
print("\n=== REGISTRO DE NUEVO PEDIDO ===");
const pedidoId = registrarPedido("C001", [
  { id_producto: "P008", cantidad: 2 },
  { id_producto: "P016", cantidad: 1 }
]);

// 3. Verificar stock después de la venta
print("\n=== STOCK DESPUÉS DE LA VENTA ===");
const p008 = db.productos.findOne({ id_producto: "P008" });
const p016 = db.productos.findOne({ id_producto: "P016" });
print(`  P008 (AirPods Pro 2): Stock = ${p008.stock}`);
print(`  P016 (SSD Samsung): Stock = ${p016.stock}`);

// 4. Cancelar el pedido
if (pedidoId) {
  print("\n=== CANCELACIÓN DE PEDIDO ===");
  cancelarPedido(pedidoId);

  // 5. Verificar stock restaurado
  print("\n=== STOCK RESTAURADO ===");
  const p008r = db.productos.findOne({ id_producto: "P008" });
  const p016r = db.productos.findOne({ id_producto: "P016" });
  print(`  P008 (AirPods Pro 2): Stock = ${p008r.stock}`);
  print(`  P016 (SSD Samsung): Stock = ${p016r.stock}`);
}

print("\n✅ Gestión de inventario demostrada correctamente");
