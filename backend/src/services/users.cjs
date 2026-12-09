const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User.cjs');
const { fallo } = require('../middlewares/http.cjs');
function publico(u) {
  return { _id: u._id, nombre: u.nombre, email: u.email };
}
function propia(id, usuario) {
  if (id !== usuario) throw fallo(403, 'Solo puedes gestionar tu cuenta');
}
async function crear(datos) {
  const hash = await bcrypt.hash(datos.password, 12);
  return publico(await User.create({ nombre: datos.nombre, email: datos.email, hash }));
}
async function login({ email, password }) {
  const u = await User.findOne({ email }).select('+hash +versionSesion');
  if (!u || !(await bcrypt.compare(password, u.hash))) throw fallo(401, 'Credenciales incorrectas');
  const token = jwt.sign({ v: u.versionSesion }, process.env.JWT_SECRET,
    { subject: String(u._id), expiresIn: '8h', algorithm: 'HS256' });
  return { token, usuario: publico(u) };
}
async function detalle(id, usuario) {
  propia(id, usuario);
  const u = await User.findById(id);
  if (!u) throw fallo(404, 'Usuario inexistente');
  return publico(u);
}
async function editar(id, datos, usuario) {
  propia(id, usuario);
  const cambios = { ...datos };
  if (cambios.password) {
    cambios.hash = await bcrypt.hash(cambios.password, 12);
    delete cambios.password;
  }
  const update = { $set: cambios };
  if (cambios.hash) update.$inc = { versionSesion: 1 };
  const u = await User.findByIdAndUpdate(id, update, { new: true });
  if (!u) throw fallo(404, 'Usuario inexistente');
  return publico(u);
}
async function borrar(id, usuario) {
  propia(id, usuario);
  if (!(await User.findByIdAndDelete(id))) throw fallo(404, 'Usuario inexistente');
  return { eliminado: id };
}
async function logout(id) {
  await User.updateOne({ _id: id }, { $inc: { versionSesion: 1 } });
}
module.exports = { crear, login, detalle, editar, borrar, logout,
  listar: async (_, id) => [await detalle(id, id)] };
