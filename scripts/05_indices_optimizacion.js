// =====================================================
// Script 05: Índices y Optimización
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

// ===== Crear Índices =====

print("--- Creando índices en colección 'productos' ---");

// Índice único en id_producto
db.productos.createIndex({ id_producto: 1 }, { unique: true, name: "idx_id_producto" });
print("✅ Índice único en productos.id_producto");

// Índice por categoría (consultas frecuentes)
db.productos.createIndex({ categoria: 1 }, { name: "idx_categoria" });
print("✅ Índice en productos.categoria");

// Índice de texto para búsqueda full-text
db.productos.createIndex(
  { nombre: "text", descripcion: "text" },
  { name: "idx_texto_producto", weights: { nombre: 10, descripcion: 5 } }
);
print("✅ Índice de texto en productos.nombre y productos.descripcion");

print("\n--- Creando índices en colección 'clientes' ---");

// Índice único en id_cliente
db.clientes.createIndex({ id_cliente: 1 }, { unique: true, name: "idx_id_cliente" });
print("✅ Índice único en clientes.id_cliente");

// Índice único en correo
db.clientes.createIndex({ correo: 1 }, { unique: true, name: "idx_correo" });
print("✅ Índice único en clientes.correo");

// Índice de texto en nombre
db.clientes.createIndex({ nombre: "text" }, { name: "idx_texto_cliente" });
print("✅ Índice de texto en clientes.nombre");

print("\n--- Creando índices en colección 'pedidos' ---");

// Índice en cliente_id (consultas de pedidos por cliente)
db.pedidos.createIndex({ cliente_id: 1 }, { name: "idx_cliente_id" });
print("✅ Índice en pedidos.cliente_id");

// Índice descendente en fecha_pedido (ordenamiento temporal)
db.pedidos.createIndex({ fecha_pedido: -1 }, { name: "idx_fecha_pedido" });
print("✅ Índice en pedidos.fecha_pedido (descendente)");

// Índice compuesto en estado + fecha_pedido (filtros combinados)
db.pedidos.createIndex({ estado: 1, fecha_pedido: -1 }, { name: "idx_estado_fecha" });
print("✅ Índice compuesto en pedidos.estado + fecha_pedido");


// ===== Verificar Índices Creados =====

print("\n--- Índices en 'productos' ---");
db.productos.getIndexes().forEach(idx => 
  print(`  ${idx.name}: ${JSON.stringify(idx.key)}`)
);

print("\n--- Índices en 'clientes' ---");
db.clientes.getIndexes().forEach(idx => 
  print(`  ${idx.name}: ${JSON.stringify(idx.key)}`)
);

print("\n--- Índices en 'pedidos' ---");
db.pedidos.getIndexes().forEach(idx => 
  print(`  ${idx.name}: ${JSON.stringify(idx.key)}`)
);


// ===== Análisis de Rendimiento con explain() =====

print("\n--- Análisis de rendimiento: buscar producto por id ---");
const explain1 = db.productos.find({ id_producto: "P001" }).explain("executionStats");
print(`  Plan ganador: ${explain1.queryPlanner.winningPlan.stage}`);
print(`  Documentos examinados: ${explain1.executionStats.totalDocsExamined}`);
print(`  Documentos retornados: ${explain1.executionStats.nReturned}`);
print(`  Tiempo de ejecución: ${explain1.executionStats.executionTimeMillis}ms`);

print("\n--- Análisis de rendimiento: buscar pedidos por estado ---");
const explain2 = db.pedidos.find({ estado: "pendiente" }).explain("executionStats");
print(`  Plan ganador: ${explain2.queryPlanner.winningPlan.stage}`);
print(`  Documentos examinados: ${explain2.executionStats.totalDocsExamined}`);
print(`  Documentos retornados: ${explain2.executionStats.nReturned}`);
print(`  Tiempo de ejecución: ${explain2.executionStats.executionTimeMillis}ms`);

print("\n--- Análisis de rendimiento: búsqueda de texto ---");
const explain3 = db.productos.find({ $text: { $search: "laptop" } }).explain("executionStats");
print(`  Plan ganador: ${explain3.queryPlanner.winningPlan.stage}`);
print(`  Documentos examinados: ${explain3.executionStats.totalDocsExamined}`);
print(`  Documentos retornados: ${explain3.executionStats.nReturned}`);

print("\n✅ Índices creados y rendimiento analizado");
