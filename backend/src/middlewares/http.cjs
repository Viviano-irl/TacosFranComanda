const Joi = require('joi');
const id = Joi.string().hex().length(24);
function fallo(status, message) {
  return Object.assign(new Error(message), { status });
}
function validar(schema, data) {
  const { value, error } = schema.validate(data, { abortEarly: false });
  if (error) throw fallo(400, error.message);
  return value;
}
function errores(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === 11000) return res.status(409).json({ error: 'Registro duplicado' });
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  if (status === 500) console.error(err.name, err.code || '');
  res.status(status).json({ error: status === 500 ? 'Error interno' : err.message });
}
module.exports = { id, fallo, validar, errores };
