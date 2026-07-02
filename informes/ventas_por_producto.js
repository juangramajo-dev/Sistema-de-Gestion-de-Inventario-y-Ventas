// =====================================================
// Informe: Ventas por Producto
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

print("╔══════════════════════════════════════════════════════════╗");
print("║        INFORME DE VENTAS POR PRODUCTO                   ║");
print("╚══════════════════════════════════════════════════════════╝");
print("");

const resultados = db.pedidos.aggregate([
  // Excluir pedidos cancelados
  { $match: { estado: { $ne: "cancelado" } } },
  // Descomponer el array de productos
  { $unwind: "$productos" },
  // Agrupar por producto
  {
    $group: {
      _id: "$productos.id_producto",
      nombre: { $first: "$productos.nombre" },
      totalUnidades: { $sum: "$productos.cantidad" },
      totalVentas: {
        $sum: { $multiply: ["$productos.cantidad", "$productos.precio_unitario"] }
      },
      numPedidos: { $sum: 1 },
      precioPromedio: { $avg: "$productos.precio_unitario" }
    }
  },
  // Ordenar por ventas totales (descendente)
  { $sort: { totalVentas: -1 } }
]).toArray();

// Mostrar resultados
let granTotalUnidades = 0;
let granTotalVentas = 0;

print("  ID      │ Producto                          │ Uds  │ Pedidos │ Precio Prom │ Total");
print("  ────────┼───────────────────────────────────┼──────┼─────────┼─────────────┼────────────");

resultados.forEach(r => {
  const nombre = r.nombre.substring(0, 33).padEnd(33);
  const uds = String(r.totalUnidades).padStart(4);
  const pedidos = String(r.numPedidos).padStart(7);
  const prom = `$${Math.round(r.precioPromedio)}`.padStart(11);
  const total = `$${r.totalVentas}`.padStart(10);

  print(`  ${r._id}  │ ${nombre} │ ${uds} │ ${pedidos} │ ${prom} │ ${total}`);

  granTotalUnidades += r.totalUnidades;
  granTotalVentas += r.totalVentas;
});

print("  ────────┼───────────────────────────────────┼──────┼─────────┼─────────────┼────────────");
print(`  TOTAL   │                                   │ ${String(granTotalUnidades).padStart(4)} │         │             │ $${granTotalVentas}`);
print(`\n  📊 ${resultados.length} productos vendidos en total`);
