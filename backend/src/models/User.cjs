/**
 * Modelo de Mongoose para la colección de usuarios.
 * Oculta el hash de contraseña y la versión de sesión en las consultas por defecto.
 */
const mongoose = require('mongoose');

const user = new mongoose.Schema(
  {
    rol: { type: String, enum: ['pendiente', 'admin', 'mesero', 'cocina', 'cajero'], default: 'pendiente' },
    nombre: { type: String, required: true, trim: true },
    // El correo se guarda en minúsculas y con índice único para evitar cuentas duplicadas
    email: { type: String, required: true, unique: true, lowercase: true },
    // select: false evita que la contraseña encriptada se envíe por accidente en consultas normales
    hash: { type: String, required: true, select: false },
    // Contador que se incrementa al cerrar sesión o cambiar contraseña para invalidar tokens previos
    versionSesion: { type: Number, default: 0, select: false }
  },
  { collection: 'users' }
);

module.exports = mongoose.model('User', user);
