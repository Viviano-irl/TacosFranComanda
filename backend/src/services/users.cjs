//Maneja el registro con hash bcrypt, inicio y cierre de sesión con JWT, y el CRUD restringido a la propia cuenta.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User.cjs');
const { fallo } = require('../middlewares/http.cjs');

// Devuelve los datos públicos del usuario.
function publico(u) {
  return {
    _id: u._id,
    nombre: u.nombre,
    email: u.email,
    rol: u.rol,
    activo: u.activo
  };
}
//Verifica que el usuario autenticado solo consulte o modifique su propia cuenta.
function propia(id, usuario) {
  if (id !== usuario) {
    throw fallo(403, 'Solo puedes gestionar tu cuenta');
  }
}

//Crea un nuevo usuario encriptando su contraseña con bcrypt (12 rondas de salt).
async function crear(datos) {
  const hash = await bcrypt.hash(datos.password, 12);
  return publico(
    await User.create({
      nombre: datos.nombre,
      email: datos.email,
      hash
    })
  );
}

//Autentica a un usuario por correo y contraseña y genera un token JWT válido por 8 horas.
async function login({ email, password }) {
  const u = await User.findOne({ email }).select('+hash +versionSesion');
  if (!u || !(await bcrypt.compare(password, u.hash))) {
    throw fallo(401, 'Credenciales incorrectas');
  }
  // Evita iniciar sesión con cuentas suspendidas.
  if (u.activo === false) {
    throw fallo(403, 'Tu cuenta ha sido desactivada');
  }

  // Incluye la versión de sesión en el payload para poder invalidar tokens tras logout o cambio de clave
  const token = jwt.sign({ v: u.versionSesion }, process.env.JWT_SECRET, {
    subject: String(u._id),
    expiresIn: '8h',
    algorithm: 'HS256'
  });

  return { token, usuario: publico(u) };
}

//Obtiene los datos públicos de la cuenta del usuario autenticado.
async function detalle(id, usuario) {
  propia(id, usuario);
  const u = await User.findById(id);
  if (!u) {
    throw fallo(404, 'Usuario inexistente');
  }
  return publico(u);
}

//Actualiza los datos de la propia cuenta. Si se cambia la contraseña, genera un nuevo hash e incrementa versionSesion para cerrar sesiones previas.
async function editar(id, datos, usuario) {
  propia(id, usuario);
  const cambios = { ...datos };

  if (cambios.password) {
    cambios.hash = await bcrypt.hash(cambios.password, 12);
    delete cambios.password;
  }

  const update = { $set: cambios };
  if (cambios.hash) {
    update.$inc = { versionSesion: 1 };
  }

  const u = await User.findByIdAndUpdate(id, update, { returnDocument: 'after' });
  if (!u) {
    throw fallo(404, 'Usuario inexistente');
  }
  return publico(u);
}

//Elimina la cuenta del usuario autenticado.
async function borrar(id, usuario) {
  propia(id, usuario);
  if (!(await User.findByIdAndDelete(id))) {
    throw fallo(404, 'Usuario inexistente');
  }
  return { eliminado: id };
}

//Cierra todas las sesiones activas del usuario incrementando su versionSesion.
async function logout(id) {
  await User.updateOne({ _id: id }, { $inc: { versionSesion: 1 } });
}

module.exports = {
  crear,
  login,
  detalle,
  editar,
  borrar,
  logout,
  // Al listar /users, devuelve únicamente el arreglo con la ficha del propio usuario autenticado
  listar: async (_, id) => [await detalle(id, id)]
};
