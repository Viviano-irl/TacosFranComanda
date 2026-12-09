const mongoose = require('mongoose');
const Mesa = require('../models/Mesa.cjs');
const Platillo = require('../models/Platillo.cjs');
const { Pedido, estados } = require('../models/Pedido.cjs');
const { fallo, validar } = require('../middlewares/http.cjs');
const { filtros } = require('../schemas/pedidos.cjs');

async function referencia(Model, id, session) {
  // Escribir en la referencia serializa altas y borrados concurrentes.
  const doc = await Model.findByIdAndUpdate(id, { $inc: { __v: 1 } }, { session, new: true });
  if (!doc) throw fallo(409, 'La mesa o el platillo ya no existe');
  return doc;
}
function calcular(precio, cantidad) {
  return Math.round(precio * 100) * cantidad / 100;
}
async function crear(datos) {
  return mongoose.connection.transaction(async session => {
    await referencia(Mesa, datos.mesaId, session);
    const plato = await referencia(Platillo, datos.platilloId, session);
    if (!plato.disponible) throw fallo(409, 'Platillo no disponible');
    const pedido = new Pedido({ ...datos, precioUnitario: plato.precio,
      total: calcular(plato.precio, datos.cantidad) });
    await pedido.save({ session });
    return pedido;
  });
}
async function editar(id, datos) {
  return mongoose.connection.transaction(async session => {
    const p = await Pedido.findById(id).session(session);
    if (!p) throw fallo(404, 'Pedido inexistente');
    if (datos.estado && datos.estado !== p.estado &&
        datos.estado !== estados[estados.indexOf(p.estado) + 1]) {
      throw fallo(409, 'Solo se puede avanzar al siguiente estado');
    }
    if (datos.mesaId && datos.mesaId !== String(p.mesaId)) {
      await referencia(Mesa, datos.mesaId, session);
    }
    if (datos.platilloId && datos.platilloId !== String(p.platilloId)) {
      const plato = await referencia(Platillo, datos.platilloId, session);
      if (!plato.disponible) throw fallo(409, 'Platillo no disponible');
      p.precioUnitario = plato.precio;
    }
    p.set(datos);
    p.total = calcular(p.precioUnitario, p.cantidad);
    await p.save({ session });
    return p;
  });
}
async function detalle(id) {
  const p = await Pedido.findById(id).populate('mesaId platilloId');
  if (!p) throw fallo(404, 'Pedido inexistente');
  return p;
}
async function listar(query) {
  const { q, estado, mesaId, page, limit } = validar(filtros, query);
  const filtro = {};
  if (estado) filtro.estado = estado;
  if (mesaId) filtro.mesaId = mesaId;
  if (q) {
    const literal = Array.from(q, ch => '\\^$.*+?()[]{}|'.includes(ch) ? '\\' + ch : ch).join('');
    const texto = new RegExp(literal, 'i');
    filtro.$or = [{ folio: texto }, { notas: texto }];
  }
  const [items, total] = await Promise.all([
    Pedido.find(filtro).sort({ fecha: -1, _id: -1 }).skip((page - 1) * limit)
      .limit(limit).populate('mesaId platilloId'),
    Pedido.countDocuments(filtro)
  ]);
  return { items, total, page, limit, paginas: Math.ceil(total / limit) };
}
async function borrar(id) {
  if (!(await Pedido.findByIdAndDelete(id))) throw fallo(404, 'Pedido inexistente');
  return { eliminado: id };
}
module.exports = { crear, editar, detalle, listar, borrar };
