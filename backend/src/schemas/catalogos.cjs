const Joi = require('joi');
const { altaMesa } = require('./mesa.cjs');

// Reglas de los platillos. El precio debe ser un número positivo de hasta 100000
const campos = {
  nombre: Joi.string().trim().min(1).max(100),
  categoria: Joi.string().valid('tacos', 'bebidas', 'extras'),
  precio: Joi.number().positive().max(100000).precision(2).strict(),
  disponible: Joi.boolean()
};

// Para editar un platillo se debe enviar al menos un campo
const editar = Joi.object(campos).min(1);

// Para darlo de alta exigen nombre, categoría y precio
// La disponibilidad es opcional
const alta = editar.fork(['nombre', 'categoria', 'precio'], c => c.required());

module.exports = {
  // Reutiliza las reglas de alta de mesas
  mesas: {
    alta: altaMesa,
    editar: altaMesa.fork(['numero', 'capacidad', 'ubicacion'],
      c => c.optional()).min(1)
  },
  platillos: { alta, editar }
};
