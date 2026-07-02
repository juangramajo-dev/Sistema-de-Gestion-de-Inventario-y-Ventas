import mongoose from 'mongoose';

const DetallePedidoSchema = new mongoose.Schema(
  {
    id_producto: {
      type: String,
      required: true,
    },
    nombre: {
      type: String,
      required: true,
    },
    cantidad: {
      type: Number,
      required: true,
      min: [1, 'La cantidad mínima es 1'],
    },
    precio_unitario: {
      type: Number,
      required: true,
      min: [0, 'El precio no puede ser negativo'],
    },
  },
  { _id: false }
);

const PedidoSchema = new mongoose.Schema(
  {
    cliente_id: {
      type: String,
      required: [true, 'El ID del cliente es obligatorio'],
    },
    cliente_nombre: {
      type: String,
      required: true,
    },
    productos: {
      type: [DetallePedidoSchema],
      required: true,
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'El pedido debe tener al menos un producto',
      },
    },
    fecha_pedido: {
      type: Date,
      default: Date.now,
    },
    estado: {
      type: String,
      required: true,
      enum: ['pendiente', 'enviado', 'entregado', 'cancelado'],
      default: 'pendiente',
    },
    total: {
      type: Number,
      required: true,
      min: [0, 'El total no puede ser negativo'],
    },
  },
  {
    timestamps: true,
  }
);

// Índices para consultas frecuentes
PedidoSchema.index({ cliente_id: 1 });
PedidoSchema.index({ fecha_pedido: -1 });
PedidoSchema.index({ estado: 1, fecha_pedido: -1 });

export default mongoose.models.Pedido || mongoose.model('Pedido', PedidoSchema);
