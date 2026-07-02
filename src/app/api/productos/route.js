import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Producto from '@/lib/models/Producto';

// GET - Listar todos los productos (con filtros opcionales)
export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const categoria = searchParams.get('categoria');
    const busqueda = searchParams.get('busqueda');
    const orden = searchParams.get('orden') || 'nombre';

    let filtro = {};

    if (categoria) {
      filtro.categoria = categoria;
    }

    if (busqueda) {
      filtro.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { descripcion: { $regex: busqueda, $options: 'i' } },
        { id_producto: { $regex: busqueda, $options: 'i' } },
      ];
    }

    const productos = await Producto.find(filtro).sort(orden).lean();

    return NextResponse.json({ success: true, data: productos });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST - Crear un nuevo producto
export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const producto = await Producto.create(body);

    return NextResponse.json({ success: true, data: producto }, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: 'Ya existe un producto con ese ID' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// PUT - Actualizar un producto
export async function PUT(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { id_producto, ...updateData } = body;

    if (!id_producto) {
      return NextResponse.json(
        { success: false, error: 'Se requiere id_producto' },
        { status: 400 }
      );
    }

    const producto = await Producto.findOneAndUpdate(
      { id_producto },
      updateData,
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

// DELETE - Eliminar un producto
export async function DELETE(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const id_producto = searchParams.get('id');

    if (!id_producto) {
      return NextResponse.json(
        { success: false, error: 'Se requiere el parámetro id' },
        { status: 400 }
      );
    }

    const producto = await Producto.findOneAndDelete({ id_producto });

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
      { status: 500 }
    );
  }
}
