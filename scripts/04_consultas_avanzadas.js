// =====================================================
// Script 04: Consultas Avanzadas con Agregaciones
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

// ===== 1. Consultar pedidos de un cliente específico =====
print("--- 1. Pedidos del cliente C001 (Juan Pérez) ---");
db.pedidos.find({ cliente_id: "C001" }).forEach(p => {
  print(`  Fecha: ${p.fecha_pedido.toISOString().split('T')[0]} | Estado: ${p.estado} | Total: $${p.total}`);
  p.productos.forEach(pr => print(`    - ${pr.nombre} x${pr.cantidad} ($${pr.precio_unitario})`));
});

// ===== 2. Productos más vendidos =====
print("\n--- 2. Top 10 Productos Más Vendidos ---");
db.pedidos.aggregate([
  { $match: { estado: { $ne: "cancelado" } } },
  { $unwind: "$productos" },
  {
    $group: {
      _id: "$productos.id_producto",
      nombre: { $first: "$productos.nombre" },
      totalUnidades: { $sum: "$productos.cantidad" },
      totalVentas: { $sum: { $multiply: ["$productos.cantidad", "$productos.precio_unitario"] } }
    }
  },
  { $sort: { totalVentas: -1 } },
  { $limit: 10 }
]).forEach(p => print(`  ${p.nombre}: ${p.totalUnidades} uds vendidas - $${p.totalVentas}`));

// ===== 3. Ventas por categoría =====
print("\n--- 3. Ventas por Categoría ---");
db.pedidos.aggregate([
  { $match: { estado: { $ne: "cancelado" } } },
  { $unwind: "$productos" },
  {
    $lookup: {
      from: "productos",
      localField: "productos.id_producto",
      foreignField: "id_producto",
      as: "productoInfo"
    }
  },
  { $unwind: { path: "$productoInfo", preserveNullAndEmptyArrays: true } },
  {
    $group: {
      _id: "$productoInfo.categoria",
      totalUnidades: { $sum: "$productos.cantidad" },
      totalVentas: { $sum: { $multiply: ["$productos.cantidad", "$productos.precio_unitario"] } },
      productosDistintos: { $addToSet: "$productos.id_producto" }
    }
  },
  {
    $project: {
      _id: 1,
      totalUnidades: 1,
      totalVentas: 1,
      numProductos: { $size: "$productosDistintos" }
    }
  },
  { $sort: { totalVentas: -1 } }
]).forEach(c => print(`  ${c._id}: ${c.totalUnidades} uds, $${c.totalVentas} (${c.numProductos} productos)`));

// ===== 4. Ventas por mes =====
print("\n--- 4. Ventas por Mes ---");
const meses = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
db.pedidos.aggregate([
  { $match: { estado: { $ne: "cancelado" } } },
  {
    $group: {
      _id: { year: { $year: "$fecha_pedido" }, month: { $month: "$fecha_pedido" } },
      totalVentas: { $sum: "$total" },
      numPedidos: { $sum: 1 },
      promedioVenta: { $avg: "$total" }
    }
  },
  { $sort: { "_id.year": 1, "_id.month": 1 } }
]).forEach(m => print(`  ${meses[m._id.month]} ${m._id.year}: ${m.numPedidos} pedidos - $${m.totalVentas} (Promedio: $${Math.round(m.promedioVenta)})`));

// ===== 5. Pedidos por estado =====
print("\n--- 5. Conteo de Pedidos por Estado ---");
db.pedidos.aggregate([
  {
    $group: {
      _id: "$estado",
      count: { $sum: 1 },
      totalMonto: { $sum: "$total" }
    }
  },
  { $sort: { count: -1 } }
]).forEach(e => print(`  ${e._id}: ${e.count} pedidos - $${e.totalMonto}`));

// ===== 6. Top 5 clientes con mayor gasto =====
print("\n--- 6. Top 5 Clientes con Mayor Gasto ---");
db.pedidos.aggregate([
  { $match: { estado: { $ne: "cancelado" } } },
  {
    $group: {
      _id: "$cliente_id",
      nombre: { $first: "$cliente_nombre" },
      totalGastado: { $sum: "$total" },
      numPedidos: { $sum: 1 }
    }
  },
  { $sort: { totalGastado: -1 } },
  { $limit: 5 }
]).forEach(c => print(`  ${c.nombre} (${c._id}): $${c.totalGastado} en ${c.numPedidos} pedidos`));

// ===== 7. Productos que nunca se han vendido =====
print("\n--- 7. Productos sin ventas ---");
const productosVendidos = db.pedidos.aggregate([
  { $unwind: "$productos" },
  { $group: { _id: "$productos.id_producto" } }
]).map(p => p._id);

db.productos.find({ id_producto: { $nin: productosVendidos } }).forEach(p =>
  print(`  ${p.id_producto}: ${p.nombre} (Stock: ${p.stock})`)
);

// ===== 8. Promedio de productos por pedido =====
print("\n--- 8. Promedio de productos por pedido ---");
const avgResult = db.pedidos.aggregate([
  { $match: { estado: { $ne: "cancelado" } } },
  { $project: { numProductos: { $size: "$productos" } } },
  { $group: { _id: null, promedio: { $avg: "$numProductos" } } }
]).toArray();
if (avgResult.length > 0) {
  print(`  Promedio: ${Math.round(avgResult[0].promedio * 100) / 100} productos por pedido`);
}

print("\n✅ Todas las consultas avanzadas ejecutadas");
