const Joi = require('joi');
const { alta } = require('./user.cjs');

// Roles que puede asignar el administrador.
const rol = Joi.string().valid(
  'admin',
  'mesero',
  'cocina',
  'cajero',
  'pendiente'
);

// Reutiliza las reglas de registro y exige un rol.
const crear = alta.keys({
  rol: rol.required()
});

// Permite modificar el rol o activar y desactivar cuentas.
const actualizar = Joi.object({
  rol,
  activo: Joi.boolean().strict()
}).min(1);

module.exports = { crear, actualizar };