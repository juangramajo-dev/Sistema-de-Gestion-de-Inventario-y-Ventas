import mongoose from 'mongoose';

const ProductoSchema = new mongoose.Schema(
  {
    id_producto: {
      type: String,
      required: [true, 'El ID del producto es obligatorio'],
      unique: true,
      trim: true,
    },
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    descripcion: {
      type: String,
      default: '',
      trim: true,
    },
    precio: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
    },
    stock: {
      type: Number,
      required: [true, 'El stock es obligatorio'],
      min: [0, 'El stock no puede ser negativo'],
      default: 0,
    },
    categoria: {
      type: String,
      required: [true, 'La categoría es obligatoria'],
      enum: ['Computadoras', 'Teléfonos', 'Audio', 'Accesorios', 'Almacenamiento'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Índices para optimización
ProductoSchema.index({ categoria: 1 });
ProductoSchema.index({ nombre: 'text', descripcion: 'text' });

export default mongoose.models.Producto || mongoose.model('Producto', ProductoSchema);
