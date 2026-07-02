import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Pedido from '@/lib/models/Pedido';

// GET - Generar informes de ventas
export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo'); // "producto", "categoria", "mes", "dashboard"

    let resultado;

    switch (tipo) {
      case 'producto':
        resultado = await Pedido.aggregate([
          { $match: { estado: { $ne: 'cancelado' } } },
          { $unwind: '$productos' },
          {
            $group: {
              _id: '$productos.id_producto',
              nombre: { $first: '$productos.nombre' },
              totalUnidades: { $sum: '$productos.cantidad' },
              totalVentas: {
                $sum: {
                  $multiply: ['$productos.cantidad', '$productos.precio_unitario'],
                },
              },
              numPedidos: { $sum: 1 },
            },
          },
          { $sort: { totalVentas: -1 } },
        ]);
        break;

      case 'categoria':
        resultado = await Pedido.aggregate([
          { $match: { estado: { $ne: 'cancelado' } } },
          { $unwind: '$productos' },
          {
            $lookup: {
              from: 'productos',
              localField: 'productos.id_producto',
              foreignField: 'id_producto',
              as: 'productoInfo',
            },
          },
          { $unwind: { path: '$productoInfo', preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: { $ifNull: ['$productoInfo.categoria', 'Sin categoría'] },
              totalUnidades: { $sum: '$productos.cantidad' },
              totalVentas: {
                $sum: {
                  $multiply: ['$productos.cantidad', '$productos.precio_unitario'],
                },
              },
              numProductos: { $addToSet: '$productos.id_producto' },
            },
          },
          {
            $project: {
              _id: 1,
              totalUnidades: 1,
              totalVentas: 1,
              numProductos: { $size: '$numProductos' },
            },
          },
          { $sort: { totalVentas: -1 } },
        ]);
        break;

      case 'mes':
        resultado = await Pedido.aggregate([
          { $match: { estado: { $ne: 'cancelado' } } },
          {
            $group: {
              _id: {
                year: { $year: '$fecha_pedido' },
                month: { $month: '$fecha_pedido' },
              },
              totalVentas: { $sum: '$total' },
              numPedidos: { $sum: 1 },
              promedioVenta: { $avg: '$total' },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
          {
            $project: {
              _id: 0,
              year: '$_id.year',
              month: '$_id.month',
              totalVentas: 1,
              numPedidos: 1,
              promedioVenta: { $round: ['$promedioVenta', 2] },
            },
          },
        ]);
        break;

      case 'dashboard':
        // Estadísticas generales para el dashboard
        const totalPedidos = await Pedido.countDocuments({ estado: { $ne: 'cancelado' } });
        const pedidosPendientes = await Pedido.countDocuments({ estado: 'pendiente' });

        const ventasTotales = await Pedido.aggregate([
          { $match: { estado: { $ne: 'cancelado' } } },
          { $group: { _id: null, total: { $sum: '$total' } } },
        ]);

        // Ventas de los últimos 30 días
        const hace30dias = new Date();
        hace30dias.setDate(hace30dias.getDate() - 30);

        const ventasRecientes = await Pedido.aggregate([
          {
            $match: {
              estado: { $ne: 'cancelado' },
              fecha_pedido: { $gte: hace30dias },
            },
          },
          { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
        ]);

        // Top 5 productos más vendidos
        const topProductos = await Pedido.aggregate([
          { $match: { estado: { $ne: 'cancelado' } } },
          { $unwind: '$productos' },
          {
            $group: {
              _id: '$productos.id_producto',
              nombre: { $first: '$productos.nombre' },
              totalUnidades: { $sum: '$productos.cantidad' },
              totalVentas: {
                $sum: { $multiply: ['$productos.cantidad', '$productos.precio_unitario'] },
              },
            },
          },
          { $sort: { totalVentas: -1 } },
          { $limit: 5 },
        ]);

        // Pedidos recientes
        const pedidosRecientes = await Pedido.find({ estado: { $ne: 'cancelado' } })
          .sort({ fecha_pedido: -1 })
          .limit(5)
          .lean();

        resultado = {
          totalPedidos,
          pedidosPendientes,
          ventasTotales: ventasTotales[0]?.total || 0,
          ventasUltimos30Dias: ventasRecientes[0]?.total || 0,
          pedidosUltimos30Dias: ventasRecientes[0]?.count || 0,
          topProductos,
          pedidosRecientes,
        };
        break;

      default:
        return NextResponse.json(
          { success: false, error: 'Tipo de informe no válido. Use: producto, categoria, mes, dashboard' },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true, data: resultado });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
