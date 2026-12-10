const servicio = require('../services/empleados.cjs');
const esquemas = require('../schemas/empleados.cjs');
const { validar, id } = require('../middlewares/http.cjs');

// Obtiene el listado de empleados.
async function listar(req, res) {
  const empleados = await servicio.listar();
  res.json(empleados);
}

// Valida y registra una cuenta desde el panel administrativo.
async function crear(req, res) {
  const datos = validar(
    esquemas.crear.required(),
    req.body
  );

  const empleado = await servicio.crear(datos);

  res.status(201).json(empleado);
}

// Valida los cambios de rol y disponibilidad de la cuenta.
async function actualizar(req, res) {
  const empleadoId = validar(id.required(), req.params.id);

  const datos = validar(
    esquemas.actualizar.required(),
    req.body
  );

  const empleado = await servicio.actualizar(
    empleadoId,
    datos,
    req.usuario
  );

  res.json(empleado);
}

module.exports = { listar, crear, actualizar };