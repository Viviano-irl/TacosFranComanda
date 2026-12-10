/**
 * Modelo de Mongoose para la colección de pedidos (comandas).
 * Relaciona una mesa y un platillo mediante ObjectId y controla el ciclo de estados.
 */
const mongoose = require('mongoose');
const { randomUUID } = require('node:crypto');

// Ciclo de estados permitidos para una comanda en orden secuencial
const estados = ['pendiente', 'preparando', 'entregado', 'pagado'];

const esquema = new mongoose.Schema(
  {
    // Folio único generado automáticamente si no se proporciona uno (ej. en el seed)
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    folio: { type: String, unique: true, default: () => 'TF-' + randomUUID() },
    // Referencias indexadas a los catálogos de mesas y platillos
    mesaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mesa', required: true, index: true },
    platilloId: { type: mongoose.Schema.Types.ObjectId, ref: 'Platillo', required: true, index: true },
    // Los campos simples conservan el primer renglón para clientes anteriores.
    productos: { type: [new mongoose.Schema({
      platilloId: { type: mongoose.Schema.Types.ObjectId, ref: 'Platillo', required: true },
      nombre: { type: String, required: true },
      cantidad: { type: Number, required: true, min: 1 },
      precioUnitario: { type: Number, required: true },
      subtotal: { type: Number, required: true }
    }, { _id: false })], default: undefined },
    cantidad: { type: Number, required: true, min: 1 },
    notas: { type: String, default: '' },
    // Guarda el precio unitario del momento en que se creó el pedido para conservar el histórico
    nombrePlatillo: { type: String, trim: true },
    precioUnitario: { type: Number, required: true },
    total: { type: Number, required: true },
    estado: { type: String, enum: estados, default: 'pendiente' },
    fecha: { type: Date, default: Date.now }
  },
  { collection: 'pedidos' }
);

module.exports = { Pedido: mongoose.model('Pedido', esquema), estados };
