const Joi = require('joi');

//Esquemas de validación Joi para el registro, edición y acceso de usuarios.

// Reglas base de los campos de usuario (máximo 72 bytes UTF-8 por el límite de bcrypt)
const campos = {
  nombre: Joi.string().trim().min(1).max(80),
  email: Joi.string().trim().lowercase().email(),
  password: Joi.string().min(8).max(72, 'utf8')
};

// Edición parcial de cuenta: requiere al menos un campo para actualizar
const editar = Joi.object(campos).min(1);

// Registro de usuario: vuelve obligatorios nombre, email y password
const alta = editar.fork(Object.keys(campos), campo => campo.required());

// Inicio de sesión: solo exige email y password
const login = Joi.object({
  email: campos.email.required(),
  password: campos.password.required()
});

module.exports = { alta, editar, login };