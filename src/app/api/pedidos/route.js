import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Pedido from '@/lib/models/Pedido';
import Producto from '@/lib/models/Producto';

// GET - Listar pedidos (con filtros opcionales)
export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const estado = searchParams.get('estado');
    const cliente_id = searchParams.get('cliente_id');

    let filtro = {};

    if (estado) {
      filtro.estado = estado;
    }

    if (cliente_id) {
      filtro.cliente_id = cliente_id;
    }

    const pedidos = await Pedido.find(filtro)
      .sort({ fecha_pedido: -1 })
      .lean();

    return NextResponse.json({ success: true, data: pedidos });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST - Crear un pedido y actualizar stock automáticamente
export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();

    // Validar stock disponible para cada producto
    for (const item of body.productos) {
      const producto = await Producto.findOne({ id_producto: item.id_producto });

      if (!producto) {
        return NextResponse.json(
          { success: false, error: `Producto ${item.id_producto} no encontrado` },
          { status: 404 }
        );
      }

      if (producto.stock < item.cantidad) {
        return NextResponse.json(
          {
            success: false,
            error: `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}, Solicitado: ${item.cantidad}`,
          },
          { status: 400 }
        );
      }
    }

    // Calcular total
    const total = body.productos.reduce(
      (sum, item) => sum + item.precio_unitario * item.cantidad,
      0
    );

    // Crear el pedido
    const pedido = await Pedido.create({
      ...body,
      total,
      fecha_pedido: body.fecha_pedido || new Date(),
    });

    // Actualizar stock de cada producto (decrementar)
    for (const item of body.productos) {
      await Producto.findOneAndUpdate(
        { id_producto: item.id_producto },
        { $inc: { stock: -item.cantidad } }
      );
    }

    return NextResponse.json({ success: true, data: pedido }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// PUT - Actualizar estado del pedido
export async function PUT(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { _id, estado } = body;

    if (!_id || !estado) {
      return NextResponse.json(
        { success: false, error: 'Se requiere _id y estado' },
        { status: 400 }
      );
    }

    const pedidoAnterior = await Pedido.findById(_id);

    if (!pedidoAnterior) {
      return NextResponse.json(
        { success: false, error: 'Pedido no encontrado' },
        { status: 404 }
      );
    }

    // Si se cancela un pedido, devolver stock
    if (estado === 'cancelado' && pedidoAnterior.estado !== 'cancelado') {
      for (const item of pedidoAnterior.productos) {
        await Producto.findOneAndUpdate(
          { id_producto: item.id_producto },
          { $inc: { stock: item.cantidad } }
        );
      }
    }

    const pedido = await Pedido.findByIdAndUpdate(
      _id,
      { estado },
      { new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, data: pedido });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// DELETE - Eliminar un pedido (y devolver stock)
export async function DELETE(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Se requiere el parámetro id' },
        { status: 400 }
      );
    }

    const pedido = await Pedido.findById(id);

    if (!pedido) {
      return NextResponse.json(
        { success: false, error: 'Pedido no encontrado' },
        { status: 404 }
      );
    }

    // Devolver stock si el pedido no estaba cancelado
    if (pedido.estado !== 'cancelado') {
      for (const item of pedido.productos) {
        await Producto.findOneAndUpdate(
          { id_producto: item.id_producto },
          { $inc: { stock: item.cantidad } }
        );
      }
    }

    await Pedido.findByIdAndDelete(id);

    return NextResponse.json({ success: true, data: pedido });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
