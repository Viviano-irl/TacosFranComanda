const Joi = require('joi');

// Valida los datos de una mesa antes de guardarla en la base de datos
const altaMesa = Joi.object({
// El número de mesa y su capacidad son obligatorios
  numero: Joi.number().integer().positive().required(),
  capacidad: Joi.number().integer().positive().required(),
  // Normaliza el string
  ubicacion: Joi.string().trim().min(1).required()
});

module.exports = { altaMesa };
