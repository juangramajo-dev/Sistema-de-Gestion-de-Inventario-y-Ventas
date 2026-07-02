import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Producto from '@/lib/models/Producto';

// GET - Obtener estado del inventario
export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const alerta = searchParams.get('alerta'); // "bajo" para stock <= 5

    let filtro = {};

    if (alerta === 'bajo') {
      filtro.stock = { $lte: 5 };
    }

    const productos = await Producto.find(filtro)
      .select('id_producto nombre stock categoria precio')
      .sort('stock')
      .lean();

    // Estadísticas generales
    const stats = await Producto.aggregate([
      {
        $group: {
          _id: null,
          totalProductos: { $sum: 1 },
          stockTotal: { $sum: '$stock' },
          valorInventario: { $sum: { $multiply: ['$precio', '$stock'] } },
          productosBajoStock: {
            $sum: { $cond: [{ $lte: ['$stock', 5] }, 1, 0] },
          },
          productosSinStock: {
            $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] },
          },
        },
      },
    ]);

    return NextResponse.json({
      success: true,
      data: productos,
      stats: stats[0] || {
        totalProductos: 0,
        stockTotal: 0,
        valorInventario: 0,
        productosBajoStock: 0,
        productosSinStock: 0,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// PUT - Ajustar stock manualmente
export async function PUT(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { id_producto, ajuste, tipo } = body;
    // tipo: "set" para establecer valor, "add" para incrementar

    if (!id_producto || ajuste === undefined) {
      return NextResponse.json(
        { success: false, error: 'Se requiere id_producto y ajuste' },
        { status: 400 }
      );
    }

    let update;
    if (tipo === 'set') {
      update = { stock: ajuste };
    } else {
      update = { $inc: { stock: ajuste } };
    }

    const producto = await Producto.findOneAndUpdate(
      { id_producto },
      update,
      { new: true, runValidators: true }
    );

    if (!producto) {
      return NextResponse.json(
        { success: false, error: 'Producto no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: producto });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
