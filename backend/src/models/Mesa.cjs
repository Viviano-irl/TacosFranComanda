const mongoose = require('mongoose');

// El número de mesa y la capacidad deben ser enteros mayores que cero
const enteroPositivo = {
  type: Number,
  required: true,
  min: 1,
  validate: Number.isInteger
};

const esquema = new mongoose.Schema({
    // El índice único evita que dos mesas compartan el mismo número
  numero: { ...enteroPositivo, unique: true },
  capacidad: { ...enteroPositivo },
  // Quita espacios al principio y al final, deja el string
  ubicacion: { type: String, trim: true, required: true }
}, { collection: 'mesas' });

module.exports = mongoose.model('Mesa', esquema);
