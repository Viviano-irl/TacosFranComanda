const Joi = require('joi');
const campos = {
  nombre: Joi.string().trim().min(1).max(80),
  email: Joi.string().trim().lowercase().email(),
  password: Joi.string().min(8).max(72, 'utf8')
};
const editar = Joi.object(campos).min(1);
const alta = editar.fork(Object.keys(campos), campo => campo.required());
const login = Joi.object({ email: campos.email.required(), password: campos.password.required() });
module.exports = { alta, editar, login };
