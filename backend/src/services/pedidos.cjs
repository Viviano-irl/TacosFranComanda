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
    { session, returnDocument: 'after' }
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

// Los precios de renglones existentes se leen del pedido, nunca del cliente.
async function armarLineas(entrada, pedido, session) {
  const previas = pedido?.productos?.length ? pedido.productos : pedido ? [{
    platilloId: pedido.platilloId, precioUnitario: pedido.precioUnitario,
    nombre: pedido.nombrePlatillo
  }] : [];
  const productos = [];
  let centavos = 0;
  for (const linea of entrada) {
    const previa = previas.find(x => x.platilloId.equals(linea.platilloId));
    const plato = await referencia(Platillo, linea.platilloId, session);
    if (!previa && !plato.disponible) throw fallo(409, 'Platillo no disponible');
    const precioUnitario = previa?.precioUnitario ?? plato.precio;
    const subtotal = calcular(precioUnitario, linea.cantidad);
    centavos += Math.round(subtotal * 100);
    productos.push({ platilloId: plato._id, nombre: previa?.nombre ?? plato.nombre,
      cantidad: linea.cantidad, precioUnitario, subtotal });
  }
  const primero = productos[0];
  return { productos, total: centavos / 100, platilloId: primero.platilloId,
    cantidad: primero.cantidad, nombrePlatillo: primero.nombre, precioUnitario: primero.precioUnitario };
}

async function crear(datos, usuario) {
  return mongoose.connection.transaction(async session => {
    await referencia(Mesa, datos.mesaId, session);
    const importes = await armarLineas(datos.productos ?? [datos], null, session);
    const pedido = new Pedido({ mesaId: datos.mesaId, notas: datos.notas, creadoPor: usuario, ...importes });
    await pedido.save({ session });
    return pedido;
  });
}

/*
 Actualiza un pedido controlando la transición secuencial de estados y el recálculo del total.
 Conserva el precio histórico si solo cambia la cantidad; toma el precio nuevo si cambia el platillo.
*/
async function editar(id, datos, usuario, rol) {
  return mongoose.connection.transaction(async session => {
    const p = await Pedido.findById(id).session(session);
    if (!p) {
      throw fallo(404, 'Pedido inexistente');
    }

    if (p.estado === 'pagado') throw fallo(409, 'La comanda ya fue pagada');
    if (datos.estado && Object.keys(datos).length !== 1) {
      throw fallo(400, 'Cambia el estado en una petición separada');
    }

    const cocina = rol === 'cocina' && ['preparando', 'entregado'].includes(datos.estado);
    const caja = rol === 'cajero' && datos.estado === 'pagado';
    const autor = rol === 'mesero' && p.creadoPor?.equals(usuario) &&
      p.estado === 'pendiente' && !datos.estado;
    if (rol !== 'admin' && !cocina && !caja && !autor) {
      throw fallo(403, 'Tu rol no permite este cambio');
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
    if (datos.mesaId && !p.mesaId.equals(datos.mesaId)) {
      await referencia(Mesa, datos.mesaId, session);
    }

    if (datos.productos) {
      p.set(await armarLineas(datos.productos, p, session));
    } else if (datos.platilloId || datos.cantidad !== undefined) {
      if (p.productos?.length > 1) throw fallo(400, 'Envía la lista completa de productos');
      const linea = { platilloId: datos.platilloId ?? p.platilloId,
        cantidad: datos.cantidad ?? p.cantidad };
      p.set(await armarLineas([linea], p, session));
    }
    for (const campo of ['mesaId', 'notas', 'estado']) {
      if (datos[campo] !== undefined) p.set(campo, datos[campo]);
    }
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

async function resumen() {
  const [items, conteos] = await Promise.all([
    Pedido.find().sort({ fecha: -1, _id: -1 }).limit(5).populate('mesaId platilloId'),
    Pedido.aggregate([{ $group: { _id: '$estado', total: { $sum: 1 } } }])
  ]);
  const grupos = estados.map(estado => ({
    total: conteos.find(grupo => grupo._id === estado)?.total ?? 0
  }));
  return { recientes: { items }, grupos };
}
module.exports = { crear, editar, detalle, listar, borrar, resumen };
