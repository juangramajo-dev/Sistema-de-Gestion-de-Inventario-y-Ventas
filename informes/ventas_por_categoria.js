// =====================================================
// Informe: Ventas por Categoría
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

print("╔══════════════════════════════════════════════════════════╗");
print("║        INFORME DE VENTAS POR CATEGORÍA                  ║");
print("╚══════════════════════════════════════════════════════════╝");
print("");

const resultados = db.pedidos.aggregate([
  // Excluir pedidos cancelados
  { $match: { estado: { $ne: "cancelado" } } },
  // Descomponer el array de productos
  { $unwind: "$productos" },
  // Buscar información del producto en la colección productos
  {
    $lookup: {
      from: "productos",
      localField: "productos.id_producto",
      foreignField: "id_producto",
      as: "productoInfo"
    }
  },
  { $unwind: { path: "$productoInfo", preserveNullAndEmptyArrays: true } },
  // Agrupar por categoría
  {
    $group: {
      _id: { $ifNull: ["$productoInfo.categoria", "Sin categoría"] },
      totalUnidades: { $sum: "$productos.cantidad" },
      totalVentas: {
        $sum: { $multiply: ["$productos.cantidad", "$productos.precio_unitario"] }
      },
      productosDistintos: { $addToSet: "$productos.id_producto" },
      numPedidos: { $sum: 1 }
    }
  },
  {
    $project: {
      _id: 1,
      totalUnidades: 1,
      totalVentas: 1,
      numProductos: { $size: "$productosDistintos" },
      numPedidos: 1
    }
  },
  // Ordenar por ventas
  { $sort: { totalVentas: -1 } }
]).toArray();

// Calcular gran total para porcentajes
const granTotal = resultados.reduce((sum, r) => sum + r.totalVentas, 0);

print("  Categoría          │ Productos │ Uds Vendidas │ Pedidos │ Total       │ %");
print("  ───────────────────┼───────────┼──────────────┼─────────┼─────────────┼───────");

resultados.forEach(r => {
  const cat = r._id.padEnd(19);
  const prods = String(r.numProductos).padStart(9);
  const uds = String(r.totalUnidades).padStart(12);
  const peds = String(r.numPedidos).padStart(7);
  const total = `$${r.totalVentas}`.padStart(11);
  const pct = `${((r.totalVentas / granTotal) * 100).toFixed(1)}%`.padStart(6);

  print(`  ${cat} │ ${prods} │ ${uds} │ ${peds} │ ${total} │ ${pct}`);
});

print("  ───────────────────┼───────────┼──────────────┼─────────┼─────────────┼───────");
print(`  TOTAL              │           │              │         │ $${granTotal}     │ 100.0%`);
print(`\n  📊 ${resultados.length} categorías con ventas registradas`);
