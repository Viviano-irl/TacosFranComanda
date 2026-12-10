const { fallo } = require('./http.cjs');

// Restringe el acceso a las operaciones administrativas.
module.exports = function admin(req, res, next) {
  if (req.rol !== 'admin') {
    throw fallo(403, 'Se requieren permisos de administrador');
  }

  next();
};