const { Router } = require('express');
const recurso = require('../controllers/crud.cjs');
const catalogo = require('../services/catalogos.cjs');
const esquemas = require('../schemas/catalogos.cjs');
const Mesa = require('../models/Mesa.cjs');
const Platillo = require('../models/Platillo.cjs');

const r = Router();

// Configura el CRUD de mesas con sus reglas de validación. Lista por número
// ascendente y usa mesaId para comprobar si un pedido ocupa la mesa al borrarla
r.use('/mesas', recurso(catalogo(Mesa, 'mesaId', { numero: 1 }), esquemas.mesas));

// Configura el CRUD de platillos con sus reglas de validación. Lista por nombre
// en orden alfabético y usa platilloId para comprobar si un pedido usa el platillo
r.use('/platillos', recurso(catalogo(Platillo, 'platilloId', { nombre: 1 }), esquemas.platillos));

module.exports = r;