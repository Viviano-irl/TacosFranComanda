const Joi = require('joi');
const { id } = require('../middlewares/http.cjs');
const { estados } = require('../models/Pedido.cjs');

// Campos editables permitidos para una comanda
const campos = {
  mesaId: id,
  platilloId: id,
  cantidad: Joi.number().integer().min(1).max(999),
  notas: Joi.string().trim().allow('').max(300)
};

// Esquema para crear un pedido: exige mesa, platillo y cantidad
const alta = Joi.object(campos).fork(['mesaId', 'platilloId', 'cantidad'], c => c.required());

// Esquema para editar parcialmente un pedido: permite cambiar campos o avanzar el estado (mínimo 1 campo)
const editar = Joi.object({
  ...campos,
  estado: Joi.string().valid(...estados)
}).min(1);

// Esquema para validar los parámetros de consulta (búsqueda, filtros y paginación)
const filtros = Joi.object({
  q: Joi.string().trim().max(80),
  estado: Joi.string().valid(...estados),
  mesaId: id,
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

module.exports = { alta, editar, filtros };