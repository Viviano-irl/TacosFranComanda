const Joi = require('joi');
const { id } = require('../middlewares/http.cjs');
const { estados } = require('../models/Pedido.cjs');

const cantidad = Joi.number().integer().min(1).max(999);
const productos = Joi.array().min(1).max(40).items(Joi.object({
  platilloId: id.lowercase().required(),
  cantidad: cantidad.required()
})).unique('platilloId');
const campos = {
  mesaId: id, cantidad, platilloId: id.lowercase(), productos,
  notas: Joi.string().trim().allow('').max(300)
};
const alta = Joi.object({ ...campos, mesaId: id.required() })
  .xor('productos', 'platilloId').and('platilloId', 'cantidad');
const editar = Joi.object({ ...campos, estado: Joi.string().valid(...estados) })
  .min(1).nand('productos', 'platilloId').nand('productos', 'cantidad');

// Esquema para validar los parámetros de consulta (búsqueda, filtros y paginación)
const filtros = Joi.object({
  q: Joi.string().trim().max(80),
  estado: Joi.string().valid(...estados),
  mesaId: id,
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

module.exports = { alta, editar, filtros };
