const { Router } = require('express');
const recurso = require('../controllers/crud.cjs');
const proteger = require('../middlewares/proteger.cjs');
const { validar } = require('../middlewares/http.cjs');
const users = require('../services/users.cjs');
const esquema = require('../schemas/user.cjs');
const r = Router();
r.post('/auth/register', async (req, res) => {
  res.status(201).json(await users.crear(validar(esquema.alta.required(), req.body)));
});
r.post('/auth/login', async (req, res) => {
  res.json(await users.login(validar(esquema.login.required(), req.body)));
});
r.get('/auth/me', proteger, async (req, res) => {
  res.json(await users.detalle(req.usuario, req.usuario));
});
r.post('/auth/logout', proteger, async (req, res) => {
  await users.logout(req.usuario);
  res.json({ sesion: 'cerrada' });
});
r.use('/users', recurso(users, esquema, true));
module.exports = r;
