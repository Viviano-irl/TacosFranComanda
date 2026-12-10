/**
 * Rutas de autenticación y gestión de cuentas de usuario.
 * Expone registro y login públicos, consulta/cierre de sesión protegidos y el CRUD privado de /users.
 */
const { Router } = require('express');
const recurso = require('../controllers/crud.cjs');
const proteger = require('../middlewares/proteger.cjs');
const { validar } = require('../middlewares/http.cjs');
const users = require('../services/users.cjs');
const esquema = require('../schemas/user.cjs');

const r = Router();

// Registro público de una nueva cuenta de usuario
r.post('/auth/register', async (req, res) => {
  res.status(201).json(await users.crear(validar(esquema.alta.required(), req.body)));
});

// Inicio de sesión: valida credenciales y devuelve el token JWT junto al usuario
r.post('/auth/login', async (req, res) => {
  res.json(await users.login(validar(esquema.login.required(), req.body)));
});

// Devuelve los datos públicos del usuario autenticado actualmente
r.get('/auth/me', proteger, async (req, res) => {
  res.json(await users.detalle(req.usuario, req.usuario));
});

// Cierra la sesión actual invalidando los tokens previos del usuario
r.post('/auth/logout', proteger, async (req, res) => {
  await users.logout(req.usuario);
  res.json({ sesion: 'cerrada' });
});

// Monta las rutas CRUD de /users en modo totalmente privado (privado = true)
r.use('/users', recurso(users, esquema, true));

module.exports = r;