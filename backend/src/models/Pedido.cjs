const mongoose = require('mongoose');
const { randomUUID } = require('node:crypto');
const estados = ['pendiente', 'preparando', 'entregado', 'pagado'];
const esquema = new mongoose.Schema({
  folio: { type: String, unique: true, default: () => 'TF-' + randomUUID() },
  mesaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mesa', required: true, index: true },
  platilloId: { type: mongoose.Schema.Types.ObjectId, ref: 'Platillo', required: true, index: true },
  cantidad: { type: Number, required: true, min: 1 },
  notas: { type: String, default: '' },
  precioUnitario: { type: Number, required: true },
  total: { type: Number, required: true },
  estado: { type: String, enum: estados, default: 'pendiente' },
  fecha: { type: Date, default: Date.now }
}, { collection: 'pedidos' });
module.exports = { Pedido: mongoose.model('Pedido', esquema), estados };
