/**
 * Servicio de lógica de negocio para pedidos (comandas).
 * Gestiona transacciones, integridad de referencias, cálculo de totales, ciclo de estados y paginación.
 */
const mongoose = require('mongoose');
const Mesa = require('../models/Mesa.cjs');
const Platillo = require('../models/Platillo.cjs');
const { Pedido, estados } = require('../models/Pedido.cjs');
const { fallo, validar } = require('../middlewares/http.cjs');
const { filtros } = require('../schemas/pedidos.cjs');

//Verifica que la mesa o el platillo referenciado exista dentro de la transacción.
async function referencia(Model, id, session) {
  const doc = await Model.findByIdAndUpdate(
    id,
    { $inc: { __v: 1 } },
    { session, new: true }
  );
  if (!doc) {
    throw fallo(409, 'La mesa o el platillo ya no existe');
  }
  return doc;
}

//Calcula el total trabajando en centavos para evitar errores de redondeo con decimales.
function calcular(precio, cantidad) {
  return (Math.round(precio * 100) * cantidad) / 100;
}

//Crea un nuevo pedido validando la existencia de mesa/platillo y su disponibilidad.
async function crear(datos) {
  return mongoose.connection.transaction(async session => {
    await referencia(Mesa, datos.mesaId, session);
    const plato = await referencia(Platillo, datos.platilloId, session);

    if (!plato.disponible) {
      throw fallo(409, 'Platillo no disponible');
    }

    const pedido = new Pedido({
      ...datos,
      precioUnitario: plato.precio,
      total: calcular(plato.precio, datos.cantidad)
    });

    await pedido.save({ session });
    return pedido;
  });
}

/*
 Actualiza un pedido controlando la transición secuencial de estados y el recálculo del total.
 Conserva el precio histórico si solo cambia la cantidad; toma el precio nuevo si cambia el platillo.
*/
async function editar(id, datos) {
  return mongoose.connection.transaction(async session => {
    const p = await Pedido.findById(id).session(session);
    if (!p) {
      throw fallo(404, 'Pedido inexistente');
    }

    if (p.estado === 'pagado') throw fallo(409, 'La comanda ya fue pagada');
    if (datos.estado && Object.keys(datos).length !== 1) {
      throw fallo(400, 'Cambia el estado en una petición separada');
    }

    // Valida que el cambio de estado solo avance al paso inmediato siguiente
    if (
      datos.estado &&
      datos.estado !== p.estado &&
      datos.estado !== estados[estados.indexOf(p.estado) + 1]
    ) {
      throw fallo(409, 'Solo se puede avanzar al siguiente estado');
    }

    // Si cambió de mesa, verifica que la nueva mesa exista
    if (datos.mesaId && datos.mesaId !== String(p.mesaId)) {
      await referencia(Mesa, datos.mesaId, session);
    }

    // Si cambió de platillo, verifica disponibilidad y actualiza el precio unitario
    if (datos.platilloId && datos.platilloId !== String(p.platilloId)) {
      const plato = await referencia(Platillo, datos.platilloId, session);
      if (!plato.disponible) {
        throw fallo(409, 'Platillo no disponible');
      }
      p.precioUnitario = plato.precio;
    }

    p.set(datos);
    p.total = calcular(p.precioUnitario, p.cantidad);
    await p.save({ session });
    return p;
  });
}

//Obtiene el detalle de un pedido con los documentos de mesa y platillo poblados.
async function detalle(id) {
  const p = await Pedido.findById(id).populate('mesaId platilloId');
  if (!p) {
    throw fallo(404, 'Pedido inexistente');
  }
  return p;
}

//Lista pedidos con soporte para filtros por texto (folio/notas), estado, mesa y paginación.
async function listar(query) {
  const { q, estado, mesaId, page, limit } = validar(filtros, query);
  const filtro = {};

  if (estado) filtro.estado = estado;
  if (mesaId) filtro.mesaId = mesaId;

  // Escapa caracteres especiales de expresión regular para hacer una búsqueda segura
  if (q) {
    const literal = Array.from(q, ch => ('\\^$.*+?()[]{}|'.includes(ch) ? '\\' + ch : ch)).join('');
    const texto = new RegExp(literal, 'i');
    filtro.$or = [{ folio: texto }, { notas: texto }];
  }

  const [items, total] = await Promise.all([
    Pedido.find(filtro)
      .sort({ fecha: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('mesaId platilloId'),
    Pedido.countDocuments(filtro)
  ]);

  return {
    items,
    total,
    page,
    limit,
    paginas: Math.ceil(total / limit)
  };
}

// El estado forma parte del filtro para que un cobro concurrente impida borrar.
async function borrar(id) {
  const eliminado = await Pedido.findOneAndDelete({ _id: id, estado: { $ne: 'pagado' } });
  if (eliminado) return { eliminado: id };
  if (await Pedido.exists({ _id: id })) throw fallo(409, 'La comanda ya fue pagada');
  throw fallo(404, 'Pedido inexistente');
}

module.exports = { crear, editar, detalle, listar, borrar };
