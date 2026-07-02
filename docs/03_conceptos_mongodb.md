# Conceptos Clave de MongoDB para la Exposición

Esta guía contiene los conceptos teóricos de MongoDB aplicados directamente a las decisiones que tomamos en nuestro proyecto TechStore. Sirve como material de estudio para poder defender y explicar la arquitectura de la base de datos ante el profesor.

---

## 1. SQL vs NoSQL (Documental)

El concepto más básico que deben dominar. El profesor puede preguntar: *"¿Por qué MongoDB y no MySQL?"*

*   **En SQL (Relacional):** Guardas los datos en **Tablas**, compuestas por **Filas** y **Columnas**. Las tablas se relacionan entre sí rígidamente.
*   **En MongoDB (NoSQL Documental):** Guardas los datos en **Colecciones**, compuestas por **Documentos** (formato BSON, muy similar a JSON). No hay esquemas fijos y rígidos por defecto, lo que permite guardar estructuras complejas (como listas dentro de objetos) en un solo registro.
*   **Aplicación en el proyecto:** Nos permitió guardar todo un carrito de compras (array de productos) dentro de un solo documento de "Pedido", sin necesidad de crear una tabla intermedia como `Detalle_Pedido`.

## 2. Documentos Embebidos vs. Referencias (Desnormalización)

Este es el concepto **MÁS IMPORTANTE** del diseño de nuestra base de datos. 

*   **Normalización (El estilo antiguo):** Si un pedido tiene un producto, guardas solo el ID del producto (Referencia). Para ver el pedido completo con el nombre del producto, la base de datos tiene que ir a buscar (hacer JOIN) a la otra tabla.
*   **Desnormalización / Datos Embebidos (Nuestro enfoque):** Copiar los datos del producto (ID, nombre, precio, cantidad) **adentro** del documento del Pedido en el momento de la compra.
*   **¿Por qué lo hicimos así?** 
    1. **Rendimiento:** Cuando abrimos la vista de "Pedidos", la base de datos lee un solo documento y ya tiene toda la información. Es rapidísimo.
    2. **Integridad del Historial:** Si dentro de 6 meses le subimos el precio a una "Laptop", el pedido antiguo de Juan no se va a alterar, porque guardó una foto (snapshot) del precio y nombre exacto que tenía ese día.

## 3. Validación de Esquemas (JSON Schema Validator)

Es común escuchar que "MongoDB no tiene esquema y puedes guardar lo que sea". Esto es un mito a medias, y el profesor querrá saber si controlamos la entrada de datos.

*   **Concepto:** Aunque MongoDB es flexible (schemaless), nos permite activar **Reglas de Validación (Validators)** a nivel de base de datos usando el estándar de *JSON Schema*.
*   **Aplicación en el proyecto:** En nuestro script `01_crear_colecciones.js`, configuramos validadores. Gracias a esto, la base de datos prohíbe que se guarde un producto sin `nombre`, o con un `precio` o `stock` negativo. Si intentas meter un correo sin formato `@`, la base de datos lo rechaza. Esto garantiza que la información siempre esté limpia.

## 4. Aggregation Pipeline (Tubería de Agregación)

Cuando hablen de la sección de **"Informes"** o estadísticas, este es el concepto a usar.

*   **Concepto:** Es un framework avanzado para procesar datos. Funciona como una cinta transportadora: los documentos entran, pasan por varias "etapas" (stages) donde se filtran, transforman o agrupan, y sale un resultado final resumido.
*   **Nuestras etapas principales (Stages):**
    *   `$match`: Funciona como un `WHERE`. (Ej: Filtramos para que solo pasen los pedidos que NO están "cancelados").
    *   `$unwind`: Si un pedido tiene 3 productos adentro, esta etapa "desenrolla" el documento y lo convierte temporalmente en 3 documentos individuales para poder contarlos fácilmente.
    *   `$group`: Agrupa los documentos (Ej: por Categoría o por Mes) y hace cálculos matemáticos usando sumas (`$sum`) o promedios (`$avg`).
*   **Aplicación en el proyecto:** Toda la lógica de "Ventas por Categoría", "Ventas por Mes" y "Productos más vendidos" se calcula directamente en MongoDB con agregaciones, enviando solo los números finales al frontend para los gráficos.

## 5. Operadores de Actualización

Para explicar cómo gestionamos el inventario, deben mencionar los operadores. No reemplazamos todo el documento cada vez que vendemos algo, usamos operadores específicos:

*   `$set`: Cambia un campo específico. (Ej: Cambiar el estado de un pedido a "entregado").
*   `$inc`: Incrementa (o decrementa) un valor matemático de forma atómica. 
*   **Aplicación en el proyecto (Inventario Automático):** Cuando se crea un pedido, usamos `$inc: { stock: -2 }` para restar exactamente 2 unidades del stock. Cuando se cancela un pedido, usamos `$inc: { stock: 2 }` para devolverlas. 

## 6. Índices (Indexes)

Demuestra conocimiento avanzado sobre rendimiento.

*   **Concepto:** Los índices son como el índice alfabético al final de un libro. Ayudan a la base de datos a encontrar los registros rapidísimo sin tener que leer toda la colección de principio a fin (Collection Scan).
*   **Aplicación en el proyecto:** En el script `05_indices_optimizacion.js` creamos:
    1. **Índices únicos:** Para garantizar que nunca existan dos clientes con el mismo `id_cliente` o `correo`.
    2. **Índices compuestos:** Para ordenar los pedidos rápidamente por `estado` y `fecha_pedido`.
    3. **Índices de Texto (`text`):** Para poder crear barras de búsqueda ultra rápidas por nombre o descripción de producto.

---

### Resumen para el final de la exposición:
*"En conclusión, no usamos MongoDB solo para 'guardar datos', sino que aprovechamos sus características NoSQL para tener un esquema validado, datos embebidos para un rendimiento ultra rápido en lectura de facturación, agregaciones para evitar lógica pesada en el servidor web, y transacciones atómicas para el control preciso del stock."*
