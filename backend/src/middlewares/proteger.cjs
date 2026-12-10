//Middleware de autenticación con JWT. Verifica que la petición incluya un token Bearer válido y que la sesión siga activa.
const jwt = require('jsonwebtoken');
const User = require('../models/User.cjs');
const { fallo } = require('./http.cjs');

module.exports = async function proteger(req, res, next) {
  // Extrae el token del encabezado Authorization con formato "Bearer <token>"
  const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '')?.[1];
  let payload;

  try {
    payload = jwt.verify(token || '', process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw fallo(401, 'Inicia sesion de nuevo');
  }

  // Comprueba que el usuario exista y que la versión de sesión coincida (evita usar tokens tras logout)
  const u = await User.findById(payload.sub).select('+versionSesion');
  if (!u || u.versionSesion !== payload.v) {
    throw fallo(401, 'Sesion cerrada');
  }

  // Adjunta el ID del usuario autenticado a la petición para los siguientes controladores
  req.usuario = String(u._id);
  req.rol = u.rol;
  next();
};
