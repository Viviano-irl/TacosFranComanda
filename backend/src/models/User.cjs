const mongoose = require('mongoose');

// Modelo de usuarios y permisos del sistema.
const user = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    // La contraseña se almacena mediante un hash.
    hash: {
      type: String,
      required: true,
      select: false
    },

    // Las cuentas registradas públicamente requieren aprobación.
    rol: {
      type: String,
      enum: ['pendiente', 'admin', 'mesero', 'cocina', 'cajero'],
      default: 'pendiente'
    },

    // Permite suspender una cuenta conservando sus datos.
    activo: {
      type: Boolean,
      default: true
    },

    // Invalida sesiones anteriores al modificar permisos.
    versionSesion: {
      type: Number,
      default: 0,
      select: false
    }
  },
  { collection: 'users' }
);

module.exports = mongoose.model('User', user);