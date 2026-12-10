const { Router } = require('express');
const proteger = require('../middlewares/proteger.cjs');
const admin = require('../middlewares/admin.cjs');
const controlador = require('../controllers/empleados.cjs');

const router = Router();

// Todas las rutas requieren autenticación y permisos administrativos.
router.use(proteger, admin);

// Consulta, registro y modificación de empleados.
router.get('/', controlador.listar);
router.post('/', controlador.crear);
router.patch('/:id', controlador.actualizar);

module.exports = router;