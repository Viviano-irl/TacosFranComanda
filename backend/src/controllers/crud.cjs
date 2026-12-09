const { Router } = require('express');
const { id, validar } = require('../middlewares/http.cjs');
const proteger = require('../middlewares/proteger.cjs');

function recurso(servicio, esquemas, privado = false) {
  const ruta = Router();
  if (privado) ruta.use(proteger);
  const escritura = privado ? [] : [proteger];
  ruta.param('id', (req, res, next, valor) => {
    validar(id.required(), valor);
    next();
  });
  ruta.get('/', async (req, res) => {
    res.json(await servicio.listar(req.query, req.usuario));
  });
  ruta.get('/:id', async (req, res) => {
    res.json(await servicio.detalle(req.params.id, req.usuario));
  });
  ruta.post('/', ...escritura, async (req, res) => {
    const datos = validar(esquemas.alta.required(), req.body);
    res.status(201).json(await servicio.crear(datos, req.usuario));
  });
  ruta.patch('/:id', ...escritura, async (req, res) => {
    const datos = validar(esquemas.editar.required(), req.body);
    res.json(await servicio.editar(req.params.id, datos, req.usuario));
  });
  ruta.delete('/:id', ...escritura, async (req, res) => {
    res.json(await servicio.borrar(req.params.id, req.usuario));
  });
  return ruta;
}
module.exports = recurso;
