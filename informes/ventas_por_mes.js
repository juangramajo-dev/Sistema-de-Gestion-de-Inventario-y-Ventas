// =====================================================
// Informe: Ventas por Mes
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

print("╔══════════════════════════════════════════════════════════╗");
print("║          INFORME DE VENTAS POR MES                      ║");
print("╚══════════════════════════════════════════════════════════╝");
print("");

const meses = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
               "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const resultados = db.pedidos.aggregate([
  // Excluir pedidos cancelados
  { $match: { estado: { $ne: "cancelado" } } },
  // Agrupar por año y mes
  {
    $group: {
      _id: {
        year: { $year: "$fecha_pedido" },
        month: { $month: "$fecha_pedido" }
      },
      totalVentas: { $sum: "$total" },
      numPedidos: { $sum: 1 },
      promedioVenta: { $avg: "$total" },
      ventaMaxima: { $max: "$total" },
      ventaMinima: { $min: "$total" }
    }
  },
  // Ordenar cronológicamente
  { $sort: { "_id.year": 1, "_id.month": 1 } },
  // Formatear resultado
  {
    $project: {
      _id: 0,
      year: "$_id.year",
      month: "$_id.month",
      totalVentas: 1,
      numPedidos: 1,
      promedioVenta: { $round: ["$promedioVenta", 2] },
      ventaMaxima: 1,
      ventaMinima: 1
    }
  }
]).toArray();

print("  Mes              │ Pedidos │ Total       │ Promedio   │ Mayor      │ Menor");
print("  ─────────────────┼─────────┼─────────────┼────────────┼────────────┼────────────");

let granTotal = 0;
let granPedidos = 0;

resultados.forEach(r => {
  const mes = `${meses[r.month]} ${r.year}`.padEnd(17);
  const peds = String(r.numPedidos).padStart(7);
  const total = `$${r.totalVentas}`.padStart(11);
  const prom = `$${r.promedioVenta}`.padStart(10);
  const mayor = `$${r.ventaMaxima}`.padStart(10);
  const menor = `$${r.ventaMinima}`.padStart(10);

  print(`  ${mes} │ ${peds} │ ${total} │ ${prom} │ ${mayor} │ ${menor}`);

  granTotal += r.totalVentas;
  granPedidos += r.numPedidos;
});

print("  ─────────────────┼─────────┼─────────────┼────────────┼────────────┼────────────");
print(`  TOTAL            │ ${String(granPedidos).padStart(7)} │ $${granTotal}     │ $${Math.round(granTotal / granPedidos)}       │            │`);

// Mes con más ventas
if (resultados.length > 0) {
  const mejorMes = resultados.reduce((best, r) => r.totalVentas > best.totalVentas ? r : best);
  print(`\n  🏆 Mejor mes: ${meses[mejorMes.month]} ${mejorMes.year} con $${mejorMes.totalVentas} en ${mejorMes.numPedidos} pedidos`);
}

print(`\n  📊 Período: ${resultados.length} meses analizados`);
