const Joi = require('joi');
const { id } = require('../middlewares/http.cjs');
const { estados } = require('../models/Pedido.cjs');
const campos = {
  mesaId: id, platilloId: id, cantidad: Joi.number().integer().min(1).max(999),
  notas: Joi.string().trim().allow('').max(300)
};
const alta = Joi.object(campos).fork(['mesaId', 'platilloId', 'cantidad'], c => c.required());
const editar = Joi.object({ ...campos, estado: Joi.string().valid(...estados) }).min(1);
const filtros = Joi.object({
  q: Joi.string().trim().max(80), estado: Joi.string().valid(...estados), mesaId: id,
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});
module.exports = { alta, editar, filtros };
