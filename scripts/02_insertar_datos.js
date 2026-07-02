// =====================================================
// Script 02: Insertar Datos de Prueba
// Ejecutar en MongoDB Compass > Mongosh
// =====================================================

use("tienda_electronica");

// ===== PRODUCTOS (18 productos en 5 categorías) =====

db.productos.insertMany([
  // Computadoras
  { id_producto: "P001", nombre: "Laptop Dell Inspiron 15", descripcion: "Laptop de alto rendimiento con Intel Core i7, 16GB RAM, 512GB SSD", precio: 1200, stock: NumberInt(10), categoria: "Computadoras" },
  { id_producto: "P002", nombre: "MacBook Air M2", descripcion: "Laptop ultraligera con chip Apple M2, 8GB RAM, 256GB SSD", precio: 1299, stock: NumberInt(7), categoria: "Computadoras" },
  { id_producto: "P003", nombre: "HP Pavilion Gaming", descripcion: "Laptop gaming con RTX 3050, Intel Core i5, 8GB RAM", precio: 950, stock: NumberInt(5), categoria: "Computadoras" },

  // Teléfonos
  { id_producto: "P004", nombre: "iPhone 15 Pro", descripcion: "Smartphone con chip A17 Pro, cámara de 48MP, 256GB", precio: 1199, stock: NumberInt(15), categoria: "Teléfonos" },
  { id_producto: "P005", nombre: "Samsung Galaxy S24", descripcion: "Smartphone con Snapdragon 8 Gen 3, 128GB, pantalla AMOLED", precio: 899, stock: NumberInt(12), categoria: "Teléfonos" },
  { id_producto: "P006", nombre: "Xiaomi Redmi Note 13", descripcion: "Smartphone gama media con cámara de 108MP, 128GB", precio: 249, stock: NumberInt(20), categoria: "Teléfonos" },
  { id_producto: "P007", nombre: "Google Pixel 8", descripcion: "Smartphone con cámara inteligente y Android puro", precio: 699, stock: NumberInt(8), categoria: "Teléfonos" },

  // Audio
  { id_producto: "P008", nombre: "AirPods Pro 2", descripcion: "Audífonos inalámbricos con cancelación de ruido activa", precio: 249, stock: NumberInt(25), categoria: "Audio" },
  { id_producto: "P009", nombre: "Sony WH-1000XM5", descripcion: "Audífonos over-ear premium con ANC líder en la industria", precio: 349, stock: NumberInt(10), categoria: "Audio" },
  { id_producto: "P010", nombre: "JBL Charge 5", descripcion: "Altavoz portátil Bluetooth resistente al agua", precio: 179, stock: NumberInt(18), categoria: "Audio" },
  { id_producto: "P011", nombre: "Bose QuietComfort 45", descripcion: "Audífonos over-ear con cancelación de ruido", precio: 329, stock: NumberInt(6), categoria: "Audio" },

  // Accesorios
  { id_producto: "P012", nombre: "Mouse Logitech MX Master 3S", descripcion: "Mouse ergonómico inalámbrico para productividad", precio: 99, stock: NumberInt(30), categoria: "Accesorios" },
  { id_producto: "P013", nombre: "Teclado Mecánico Keychron K6", descripcion: "Teclado mecánico compacto 65% con RGB", precio: 89, stock: NumberInt(15), categoria: "Accesorios" },
  { id_producto: "P014", nombre: "Webcam Logitech C920", descripcion: "Webcam Full HD 1080p con micrófono integrado", precio: 69, stock: NumberInt(22), categoria: "Accesorios" },
  { id_producto: "P015", nombre: "Hub USB-C Anker 7 en 1", descripcion: "Hub USB-C con HDMI, USB 3.0, SD card reader", precio: 45, stock: NumberInt(35), categoria: "Accesorios" },

  // Almacenamiento
  { id_producto: "P016", nombre: "SSD Samsung 970 EVO 1TB", descripcion: "SSD NVMe de alto rendimiento, lectura hasta 3500MB/s", precio: 109, stock: NumberInt(40), categoria: "Almacenamiento" },
  { id_producto: "P017", nombre: "Disco Duro Seagate 2TB", descripcion: "HDD externo portátil USB 3.0", precio: 69, stock: NumberInt(25), categoria: "Almacenamiento" },
  { id_producto: "P018", nombre: "USB SanDisk Ultra 128GB", descripcion: "Memoria USB 3.0 de alta velocidad", precio: 15, stock: NumberInt(50), categoria: "Almacenamiento" },
]);

print("✅ 18 productos insertados");

// ===== CLIENTES (10 clientes) =====

db.clientes.insertMany([
  { id_cliente: "C001", nombre: "Juan Pérez", correo: "juan@example.com", telefono: "123456789", direccion: "Av. Central 123" },
  { id_cliente: "C002", nombre: "María García", correo: "maria@example.com", telefono: "987654321", direccion: "Calle Norte 456" },
  { id_cliente: "C003", nombre: "Carlos López", correo: "carlos@example.com", telefono: "555123456", direccion: "Blvd. Sur 789" },
  { id_cliente: "C004", nombre: "Ana Martínez", correo: "ana@example.com", telefono: "555987654", direccion: "Av. Reforma 321" },
  { id_cliente: "C005", nombre: "Roberto Sánchez", correo: "roberto@example.com", telefono: "555246810", direccion: "Calle Libertad 654" },
  { id_cliente: "C006", nombre: "Laura Rodríguez", correo: "laura@example.com", telefono: "555135790", direccion: "Av. Independencia 987" },
  { id_cliente: "C007", nombre: "Diego Hernández", correo: "diego@example.com", telefono: "555864209", direccion: "Calle Juárez 147" },
  { id_cliente: "C008", nombre: "Sofía Torres", correo: "sofia@example.com", telefono: "555753186", direccion: "Blvd. Hidalgo 258" },
  { id_cliente: "C009", nombre: "Miguel Ramírez", correo: "miguel@example.com", telefono: "555369147", direccion: "Av. Morelos 369" },
  { id_cliente: "C010", nombre: "Valentina Flores", correo: "valentina@example.com", telefono: "555951753", direccion: "Calle Zapata 741" },
]);

print("✅ 10 clientes insertados");

// ===== PEDIDOS (15 pedidos distribuidos en 6 meses) =====

db.pedidos.insertMany([
  {
    cliente_id: "C001", cliente_nombre: "Juan Pérez",
    productos: [
      { id_producto: "P001", nombre: "Laptop Dell Inspiron 15", cantidad: NumberInt(1), precio_unitario: 1200 },
      { id_producto: "P012", nombre: "Mouse Logitech MX Master 3S", cantidad: NumberInt(1), precio_unitario: 99 },
    ],
    fecha_pedido: new Date("2025-01-15"), estado: "entregado", total: 1299
  },
  {
    cliente_id: "C002", cliente_nombre: "María García",
    productos: [
      { id_producto: "P004", nombre: "iPhone 15 Pro", cantidad: NumberInt(1), precio_unitario: 1199 },
      { id_producto: "P008", nombre: "AirPods Pro 2", cantidad: NumberInt(1), precio_unitario: 249 },
    ],
    fecha_pedido: new Date("2025-01-22"), estado: "entregado", total: 1448
  },
  {
    cliente_id: "C003", cliente_nombre: "Carlos López",
    productos: [
      { id_producto: "P002", nombre: "MacBook Air M2", cantidad: NumberInt(1), precio_unitario: 1299 },
    ],
    fecha_pedido: new Date("2025-02-05"), estado: "entregado", total: 1299
  },
  {
    cliente_id: "C001", cliente_nombre: "Juan Pérez",
    productos: [
      { id_producto: "P009", nombre: "Sony WH-1000XM5", cantidad: NumberInt(1), precio_unitario: 349 },
      { id_producto: "P015", nombre: "Hub USB-C Anker 7 en 1", cantidad: NumberInt(2), precio_unitario: 45 },
    ],
    fecha_pedido: new Date("2025-02-18"), estado: "entregado", total: 439
  },
  {
    cliente_id: "C004", cliente_nombre: "Ana Martínez",
    productos: [
      { id_producto: "P005", nombre: "Samsung Galaxy S24", cantidad: NumberInt(1), precio_unitario: 899 },
      { id_producto: "P018", nombre: "USB SanDisk Ultra 128GB", cantidad: NumberInt(3), precio_unitario: 15 },
    ],
    fecha_pedido: new Date("2025-03-01"), estado: "entregado", total: 944
  },
  {
    cliente_id: "C005", cliente_nombre: "Roberto Sánchez",
    productos: [
      { id_producto: "P003", nombre: "HP Pavilion Gaming", cantidad: NumberInt(1), precio_unitario: 950 },
      { id_producto: "P013", nombre: "Teclado Mecánico Keychron K6", cantidad: NumberInt(1), precio_unitario: 89 },
      { id_producto: "P012", nombre: "Mouse Logitech MX Master 3S", cantidad: NumberInt(1), precio_unitario: 99 },
    ],
    fecha_pedido: new Date("2025-03-12"), estado: "entregado", total: 1138
  },
  {
    cliente_id: "C006", cliente_nombre: "Laura Rodríguez",
    productos: [
      { id_producto: "P006", nombre: "Xiaomi Redmi Note 13", cantidad: NumberInt(2), precio_unitario: 249 },
    ],
    fecha_pedido: new Date("2025-03-25"), estado: "entregado", total: 498
  },
  {
    cliente_id: "C007", cliente_nombre: "Diego Hernández",
    productos: [
      { id_producto: "P010", nombre: "JBL Charge 5", cantidad: NumberInt(1), precio_unitario: 179 },
      { id_producto: "P014", nombre: "Webcam Logitech C920", cantidad: NumberInt(1), precio_unitario: 69 },
    ],
    fecha_pedido: new Date("2025-04-03"), estado: "entregado", total: 248
  },
  {
    cliente_id: "C008", cliente_nombre: "Sofía Torres",
    productos: [
      { id_producto: "P002", nombre: "MacBook Air M2", cantidad: NumberInt(1), precio_unitario: 1299 },
      { id_producto: "P008", nombre: "AirPods Pro 2", cantidad: NumberInt(1), precio_unitario: 249 },
    ],
    fecha_pedido: new Date("2025-04-15"), estado: "enviado", total: 1548
  },
  {
    cliente_id: "C009", cliente_nombre: "Miguel Ramírez",
    productos: [
      { id_producto: "P016", nombre: "SSD Samsung 970 EVO 1TB", cantidad: NumberInt(2), precio_unitario: 109 },
      { id_producto: "P017", nombre: "Disco Duro Seagate 2TB", cantidad: NumberInt(1), precio_unitario: 69 },
    ],
    fecha_pedido: new Date("2025-04-28"), estado: "enviado", total: 287
  },
  {
    cliente_id: "C010", cliente_nombre: "Valentina Flores",
    productos: [
      { id_producto: "P007", nombre: "Google Pixel 8", cantidad: NumberInt(1), precio_unitario: 699 },
    ],
    fecha_pedido: new Date("2025-05-05"), estado: "pendiente", total: 699
  },
  {
    cliente_id: "C002", cliente_nombre: "María García",
    productos: [
      { id_producto: "P011", nombre: "Bose QuietComfort 45", cantidad: NumberInt(1), precio_unitario: 329 },
      { id_producto: "P018", nombre: "USB SanDisk Ultra 128GB", cantidad: NumberInt(2), precio_unitario: 15 },
    ],
    fecha_pedido: new Date("2025-05-12"), estado: "pendiente", total: 359
  },
  {
    cliente_id: "C004", cliente_nombre: "Ana Martínez",
    productos: [
      { id_producto: "P001", nombre: "Laptop Dell Inspiron 15", cantidad: NumberInt(1), precio_unitario: 1200 },
      { id_producto: "P013", nombre: "Teclado Mecánico Keychron K6", cantidad: NumberInt(1), precio_unitario: 89 },
      { id_producto: "P012", nombre: "Mouse Logitech MX Master 3S", cantidad: NumberInt(1), precio_unitario: 99 },
    ],
    fecha_pedido: new Date("2025-05-20"), estado: "pendiente", total: 1388
  },
  {
    cliente_id: "C003", cliente_nombre: "Carlos López",
    productos: [
      { id_producto: "P004", nombre: "iPhone 15 Pro", cantidad: NumberInt(1), precio_unitario: 1199 },
    ],
    fecha_pedido: new Date("2025-06-01"), estado: "pendiente", total: 1199
  },
  {
    cliente_id: "C006", cliente_nombre: "Laura Rodríguez",
    productos: [
      { id_producto: "P009", nombre: "Sony WH-1000XM5", cantidad: NumberInt(1), precio_unitario: 349 },
      { id_producto: "P010", nombre: "JBL Charge 5", cantidad: NumberInt(1), precio_unitario: 179 },
    ],
    fecha_pedido: new Date("2025-06-10"), estado: "cancelado", total: 528
  },
]);

print("✅ 15 pedidos insertados");
print("✅ Base de datos poblada exitosamente");
