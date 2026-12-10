const mongoose = require('mongoose');

const esquema = new mongoose.Schema(
  {
    // Normaliza el nombre eliminando espacios en los extremos y asegura que no se repita
    nombre: { type: String, required: true, unique: true, trim: true },

    // Solo se aceptan las categorías definidas del menú
    categoria: { type: String, enum: ['tacos', 'bebidas', 'extras'], required: true },

    // El precio debe ser de al menos un centavo
    precio: { type: Number, required: true, min: 0.01 },

    // Declara por defecto la disponibilidad de los platillos como true
    disponible: { type: Boolean, default: true }
  },
  { collection: 'platillos' }
);

module.exports = mongoose.model('Platillo', esquema);