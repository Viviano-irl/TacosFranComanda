/**
 * Generador genérico de rutas CRUD para Express.
 * Conecta los endpoints estándar (GET, POST, PATCH, DELETE) con un servicio y sus esquemas Joi.
 */
const { Router } = require('express');
const { id, validar } = require('../middlewares/http.cjs');
const proteger = require('../middlewares/proteger.cjs');


//Crea un router CRUD reutilizable.
function recurso(servicio, esquemas, tipo = 'catalogo') {
  const ruta = Router();

  // Todas las operaciones CRUD exigen una sesión válida.
  ruta.use(proteger);
  ruta.use((req, res, next) => {
    if (tipo === 'cuenta' || req.rol === 'admin') return next();
    const personal = ['mesero', 'cocina', 'cajero'].includes(req.rol);
    if (personal && ['GET', 'HEAD'].includes(req.method)) return next();
    if (tipo === 'pedidos' && personal) {
      if (req.method === 'PATCH') return next();
      if (req.method === 'POST' && req.rol === 'mesero') return next();
    }
    res.status(403).json({ error: 'Tu cuenta no tiene permiso para esta operación' });
  });

  // La ruta fija debe evaluarse antes que /:id.
  if (tipo === 'pedidos') {
    ruta.get('/resumen', async (req, res) => {
      res.json(await servicio.resumen());
    });
  }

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
  ruta.post('/', async (req, res) => {
    const datos = validar(esquemas.alta.required(), req.body);
    res.status(201).json(await servicio.crear(datos, req.usuario, req.rol));
  });

  // Actualizar parcialmente un registro validando con el esquema de edición
  ruta.patch('/:id', async (req, res) => {
    const datos = validar(esquemas.editar.required(), req.body);
    res.json(await servicio.editar(req.params.id, datos, req.usuario, req.rol));
  });

  // Eliminar un registro por su ID
  ruta.delete('/:id', async (req, res) => {
    res.json(await servicio.borrar(req.params.id, req.usuario));
  });

  return ruta;
}

module.exports = recurso;
