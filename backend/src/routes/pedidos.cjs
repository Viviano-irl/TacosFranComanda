//Rutas CRUD para la gestión de pedidos (comandas).
//Reutiliza el controlador genérico conectando el servicio y los esquemas de pedidos.
const recurso = require('../controllers/crud.cjs');
const servicio = require('../services/pedidos.cjs');
const esquema = require('../schemas/pedidos.cjs');

module.exports = recurso(servicio, esquema, 'pedidos');
