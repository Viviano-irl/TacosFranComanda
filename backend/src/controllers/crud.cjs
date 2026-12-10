/**
 * Generador genérico de rutas CRUD para Express.
 * Conecta los endpoints estándar (GET, POST, PATCH, DELETE) con un servicio y sus esquemas Joi.
 */
const { Router } = require('express');
const { id, validar } = require('../middlewares/http.cjs');
const proteger = require('../middlewares/proteger.cjs');


//Crea un router CRUD reutilizable.
function recurso(servicio, esquemas, privado = false) {
  const ruta = Router();

  // Si el recurso es privado (ej. /users), protege todas las rutas
  if (privado) ruta.use(proteger);

  // En recursos públicos de lectura (mesas, platillos, pedidos), solo se protegen las escrituras
  const escritura = privado ? [] : [proteger];

  // Valida que el parámetro :id tenga formato válido de ObjectId (24 caracteres hexadecimales)
  ruta.param('id', (req, res, next, valor) => {
    validar(id.required(), valor);
    next();
  });

  // Listar todos los registros (con soporte para filtros en req.query)
  ruta.get('/', async (req, res) => {
    res.json(await servicio.listar(req.query, req.usuario));
  });

  // Consultar el detalle de un registro por su ID
  ruta.get('/:id', async (req, res) => {
    res.json(await servicio.detalle(req.params.id, req.usuario));
  });

  // Crear un nuevo registro validando el cuerpo con el esquema de alta
  ruta.post('/', ...escritura, async (req, res) => {
    const datos = validar(esquemas.alta.required(), req.body);
    res.status(201).json(await servicio.crear(datos, req.usuario));
  });

  // Actualizar parcialmente un registro validando con el esquema de edición
  ruta.patch('/:id', ...escritura, async (req, res) => {
    const datos = validar(esquemas.editar.required(), req.body);
    res.json(await servicio.editar(req.params.id, datos, req.usuario));
  });

  // Eliminar un registro por su ID
  ruta.delete('/:id', ...escritura, async (req, res) => {
    res.json(await servicio.borrar(req.params.id, req.usuario));
  });

  return ruta;
}

module.exports = recurso;