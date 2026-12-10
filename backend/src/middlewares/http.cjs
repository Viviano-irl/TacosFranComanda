//Utilidades HTTP, validación con Joi y middleware global de manejo de errores.
const Joi = require('joi');

// Esquema reutilizable para validar ObjectId de MongoDB (24 caracteres hexadecimales)
const id = Joi.string().hex().length(24);

//Crea un objeto Error con un código de estado HTTP personalizado.
function fallo(status, message) {
  return Object.assign(new Error(message), { status });
}

//Valida datos contra un esquema Joi y lanza un error 400 si no cumplen las reglas.
function validar(schema, data) {
  const { value, error } = schema.validate(data, { abortEarly: false });
  if (error) {
    throw fallo(400, error.message);
  }
  return value;
}

//Middleware centralizado de errores para Express.
//Traduce errores de MongoDB, Mongoose y fallos personalizados a respuestas JSON consistentes.
function errores(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Error 11000 de MongoDB: violación de índice único (registro duplicado)
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Registro duplicado' });
  }

  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);

  if (status === 500) {
    console.error(err.name, err.code || '');
  }

  res.status(status).json({
    error: status === 500 ? 'Error interno' : err.message
  });
}

module.exports = { id, fallo, validar, errores };