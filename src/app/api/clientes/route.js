import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Cliente from '@/lib/models/Cliente';

// GET - Listar todos los clientes
export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const busqueda = searchParams.get('busqueda');

    let filtro = {};

    if (busqueda) {
      filtro.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { correo: { $regex: busqueda, $options: 'i' } },
        { id_cliente: { $regex: busqueda, $options: 'i' } },
      ];
    }

    const clientes = await Cliente.find(filtro).sort('nombre').lean();

    return NextResponse.json({ success: true, data: clientes });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST - Crear un nuevo cliente
export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const cliente = await Cliente.create(body);

    return NextResponse.json({ success: true, data: cliente }, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return NextResponse.json(
        { success: false, error: `Ya existe un cliente con ese ${field}` },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// PUT - Actualizar un cliente
export async function PUT(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { id_cliente, ...updateData } = body;

    if (!id_cliente) {
      return NextResponse.json(
        { success: false, error: 'Se requiere id_cliente' },
        { status: 400 }
      );
    }

    const cliente = await Cliente.findOneAndUpdate(
      { id_cliente },
      updateData,
      { new: true, runValidators: true }
    );

    if (!cliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: cliente });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// DELETE - Eliminar un cliente
export async function DELETE(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const id_cliente = searchParams.get('id');

    if (!id_cliente) {
      return NextResponse.json(
        { success: false, error: 'Se requiere el parámetro id' },
        { status: 400 }
      );
    }

    const cliente = await Cliente.findOneAndDelete({ id_cliente });

    if (!cliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: cliente });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
