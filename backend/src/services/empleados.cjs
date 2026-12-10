const bcrypt = require('bcryptjs');
const User = require('../models/User.cjs');
const { fallo } = require('../middlewares/http.cjs');

// Consulta las cuentas ordenadas alfabéticamente.
async function listar() {
  return User.find()
    .select('nombre email rol activo')
    .sort({ nombre: 1 });
}

// Registra un empleado con el rol asignado por el administrador.
async function crear(datos) {
  const hash = await bcrypt.hash(datos.password, 12);

  const empleado = await User.create({
    nombre: datos.nombre,
    email: datos.email,
    hash,
    rol: datos.rol,
    activo: true
  });

  return {
    _id: empleado._id,
    nombre: empleado.nombre,
    email: empleado.email,
    rol: empleado.rol,
    activo: empleado.activo
  };
}

// Actualiza los permisos o el estado de una cuenta.
async function actualizar(id, datos, administrador) {
  // Evita que el administrador se suspenda o retire su propio rol.
  if (id.toLowerCase() === administrador.toLowerCase()) {
    throw fallo(409, 'No puedes modificar tus propios permisos');
  }

  const empleado = await User.findByIdAndUpdate(
    id,
    {
      $set: datos,
      $inc: { versionSesion: 1 }
    },
    {
      returnDocument: 'after',
      runValidators: true
    }
  ).select('nombre email rol activo');

  if (!empleado) {
    throw fallo(404, 'Empleado inexistente');
  }

  return empleado;
}

module.exports = { listar, crear, actualizar };