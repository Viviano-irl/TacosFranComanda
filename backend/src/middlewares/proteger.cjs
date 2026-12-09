const jwt = require('jsonwebtoken');
const User = require('../models/User.cjs');
const { fallo } = require('./http.cjs');

module.exports = async function proteger(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '')?.[1];
  let payload;
  try {
    payload = jwt.verify(token || '', process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw fallo(401, 'Inicia sesion de nuevo');
  }
  const u = await User.findById(payload.sub).select('+versionSesion');
  if (!u || u.versionSesion !== payload.v) throw fallo(401, 'Sesion cerrada');
  req.usuario = String(u._id);
  next();
};
