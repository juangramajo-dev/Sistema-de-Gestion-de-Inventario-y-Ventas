import mongoose from 'mongoose';

const ClienteSchema = new mongoose.Schema(
  {
    id_cliente: {
      type: String,
      required: [true, 'El ID del cliente es obligatorio'],
      unique: true,
      trim: true,
    },
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    correo: {
      type: String,
      required: [true, 'El correo es obligatorio'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Por favor ingresa un correo válido'],
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
    },
    direccion: {
      type: String,
      required: [true, 'La dirección es obligatoria'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Índice para búsqueda por nombre
ClienteSchema.index({ nombre: 'text' });

export default mongoose.models.Cliente || mongoose.model('Cliente', ClienteSchema);
