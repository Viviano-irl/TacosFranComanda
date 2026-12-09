const recurso = require('../controllers/crud.cjs');
const servicio = require('../services/pedidos.cjs');
const esquema = require('../schemas/pedidos.cjs');
module.exports = recurso(servicio, esquema);
