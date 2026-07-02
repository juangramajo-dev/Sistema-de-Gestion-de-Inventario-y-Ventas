// =====================================================
// Script 07: Mantenimiento y Seguridad
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

// ===== 1. RESPALDO DE DATOS =====
// Estos comandos se ejecutan desde la terminal (CMD/PowerShell), NO desde Mongosh

print("=== 1. COMANDOS DE RESPALDO (ejecutar en terminal) ===");
print("");
print("  Respaldo completo de la base de datos:");
print('  mongodump --db tienda_electronica --out ./backup/tienda_electronica');
print("");
print("  Restaurar desde respaldo:");
print('  mongorestore --db tienda_electronica ./backup/tienda_electronica/tienda_electronica');
print("");
print("  Exportar colección a JSON:");
print('  mongoexport --db tienda_electronica --collection productos --out productos.json --jsonArray');
print("");
print("  Importar colección desde JSON:");
print('  mongoimport --db tienda_electronica --collection productos --file productos.json --jsonArray');


// ===== 2. ESTADÍSTICAS DE COLECCIONES =====

print("\n=== 2. ESTADÍSTICAS DE COLECCIONES ===");

function mostrarStats(coleccion) {
  const stats = db.getCollection(coleccion).stats();
  print(`\n  📊 ${coleccion}:`);
  print(`    Documentos: ${stats.count}`);
  print(`    Tamaño datos: ${(stats.size / 1024).toFixed(2)} KB`);
  print(`    Tamaño almacenamiento: ${(stats.storageSize / 1024).toFixed(2)} KB`);
  print(`    Índices: ${stats.nindexes}`);
  print(`    Tamaño índices: ${(stats.totalIndexSize / 1024).toFixed(2)} KB`);
}

mostrarStats("productos");
mostrarStats("clientes");
mostrarStats("pedidos");


// ===== 3. VERIFICACIÓN DE INTEGRIDAD REFERENCIAL =====

print("\n=== 3. VERIFICACIÓN DE INTEGRIDAD REFERENCIAL ===");

// Verificar que todos los pedidos referencian clientes existentes
print("\n  Verificando referencias de pedidos a clientes...");
const clientesIds = db.clientes.distinct("id_cliente");
const pedidosHuerfanos = db.pedidos.find({
  cliente_id: { $nin: clientesIds }
}).toArray();

if (pedidosHuerfanos.length === 0) {
  print("  ✅ Todos los pedidos referencian clientes válidos");
} else {
  print(`  ⚠️ ${pedidosHuerfanos.length} pedidos con cliente no existente:`);
  pedidosHuerfanos.forEach(p => print(`    - Pedido ${p._id}: cliente_id = ${p.cliente_id}`));
}

// Verificar que productos en pedidos existen
print("\n  Verificando referencias de pedidos a productos...");
const productosIds = db.productos.distinct("id_producto");
const pedidosConProductoInvalido = db.pedidos.aggregate([
  { $unwind: "$productos" },
  { $match: { "productos.id_producto": { $nin: productosIds } } },
  { $project: { _id: 1, "productos.id_producto": 1, "productos.nombre": 1 } }
]).toArray();

if (pedidosConProductoInvalido.length === 0) {
  print("  ✅ Todos los productos en pedidos son válidos");
} else {
  print(`  ⚠️ ${pedidosConProductoInvalido.length} referencias a productos no existentes`);
}


// ===== 4. VERIFICACIÓN DE DATOS DUPLICADOS =====

print("\n=== 4. VERIFICACIÓN DE DUPLICADOS ===");

// Buscar correos duplicados en clientes
const correosDuplicados = db.clientes.aggregate([
  { $group: { _id: "$correo", count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]).toArray();

if (correosDuplicados.length === 0) {
  print("  ✅ No hay correos duplicados en clientes");
} else {
  print(`  ⚠️ ${correosDuplicados.length} correos duplicados encontrados`);
}

// Buscar IDs de producto duplicados
const idsDuplicados = db.productos.aggregate([
  { $group: { _id: "$id_producto", count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]).toArray();

if (idsDuplicados.length === 0) {
  print("  ✅ No hay IDs de producto duplicados");
} else {
  print(`  ⚠️ ${idsDuplicados.length} IDs duplicados encontrados`);
}


// ===== 5. VERIFICACIÓN DE STOCK NEGATIVO =====

print("\n=== 5. VERIFICACIÓN DE STOCK ===");

const stockNegativo = db.productos.find({ stock: { $lt: 0 } }).toArray();
if (stockNegativo.length === 0) {
  print("  ✅ No hay productos con stock negativo");
} else {
  print(`  ❌ ${stockNegativo.length} productos con stock negativo:`);
  stockNegativo.forEach(p => print(`    - ${p.id_producto}: ${p.nombre} (Stock: ${p.stock})`));
}

const stockCero = db.productos.find({ stock: 0 }).toArray();
print(`  ℹ️ ${stockCero.length} productos con stock = 0 (agotados)`);


// ===== 6. VALIDACIÓN DE ESQUEMAS =====

print("\n=== 6. VALIDACIÓN DE ESQUEMAS ===");

// Verificar que la validación está activa
const colecciones = ["productos", "clientes", "pedidos"];
colecciones.forEach(col => {
  const info = db.getCollectionInfos({ name: col })[0];
  if (info && info.options && info.options.validator) {
    print(`  ✅ ${col}: Validación de esquema activa`);
  } else {
    print(`  ⚠️ ${col}: Sin validación de esquema`);
  }
});


// ===== 7. RESUMEN DE SALUD DE LA BASE DE DATOS =====

print("\n=== 7. RESUMEN DE SALUD ===");
print(`  📦 Productos: ${db.productos.countDocuments()}`);
print(`  👥 Clientes: ${db.clientes.countDocuments()}`);
print(`  📋 Pedidos: ${db.pedidos.countDocuments()}`);
print(`    - Pendientes: ${db.pedidos.countDocuments({ estado: "pendiente" })}`);
print(`    - Enviados: ${db.pedidos.countDocuments({ estado: "enviado" })}`);
print(`    - Entregados: ${db.pedidos.countDocuments({ estado: "entregado" })}`);
print(`    - Cancelados: ${db.pedidos.countDocuments({ estado: "cancelado" })}`);

const ventasTotal = db.pedidos.aggregate([
  { $match: { estado: { $ne: "cancelado" } } },
  { $group: { _id: null, total: { $sum: "$total" } } }
]).toArray();
print(`  💰 Ventas totales: $${ventasTotal[0]?.total || 0}`);

print("\n✅ Mantenimiento y verificación completados");
