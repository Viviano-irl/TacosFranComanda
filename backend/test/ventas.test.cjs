const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { Pedido } = require('../src/models/Pedido.cjs');
const Platillo = require('../src/models/Platillo.cjs');
const Mesa = require('../src/models/Mesa.cjs');
const servicio = require('../src/services/pedidos.cjs');
const { alta } = require('../src/schemas/pedidos.cjs');
const id = () => new mongoose.Types.ObjectId();
const actor = id();
const producto = new mongoose.Types.ObjectId('abcdefabcdefabcdefabcdef');
function preparar(t, estado = 'pendiente') {
  const p = new Pedido({ creadoPor: actor, mesaId: id(), platilloId: producto, cantidad: 2,
    nombrePlatillo: 'Pastor', precioUnitario: 20, total: 40, estado });
  t.mock.method(mongoose.connection, 'transaction', fn => fn({}));
  t.mock.method(Pedido, 'findById', () => ({ session: async () => p }));
  t.mock.method(Pedido.prototype, 'save', async function () { await this.validate(); });
  t.mock.method(Platillo, 'findByIdAndUpdate', async valor =>
    ({ _id: new mongoose.Types.ObjectId(valor), nombre: 'Otro', precio: 30, disponible: true }));
  return p;
}
test('rechaza la edición de ventas cobradas incluso por el administrador', async t => {
  const p = preparar(t, 'pagado');
  await assert.rejects(servicio.editar(p.id, { cantidad: 1 }, actor, 'admin'), { status: 409 });
});
test('el filtro de borrado excluye ventas pagadas', async t => {
  const p = preparar(t, 'pagado');
  t.mock.method(Pedido, 'findOneAndDelete', async filtro => {
    assert.deepEqual(filtro.estado, { $ne: 'pagado' });
    return null;
  });
  t.mock.method(Pedido, 'exists', async () => true);
  await assert.rejects(servicio.borrar(p.id), { status: 409 });
});
test('la misma referencia en mayúsculas conserva nombre y precio', async t => {
  const p = preparar(t);
  await servicio.editar(p.id, { platilloId: producto.toString().toUpperCase() }, actor, 'mesero');
  assert.equal(p.nombrePlatillo, 'Pastor');
  assert.equal(p.total, 40);
});
test('otro mesero no puede alterar la cantidad', async t => {
  const p = preparar(t);
  await assert.rejects(servicio.editar(p.id, { cantidad: 1 }, id(), 'mesero'), { status: 403 });
});
test('cocina avanza pero no cobra ni cambia la cuenta', async t => {
  const p = preparar(t);
  await servicio.editar(p.id, { estado: 'preparando' }, actor, 'cocina');
  await servicio.editar(p.id, { estado: 'entregado' }, actor, 'cocina');
  await assert.rejects(servicio.editar(p.id, { estado: 'pagado' }, actor, 'cocina'), { status: 403 });
  await assert.rejects(servicio.editar(p.id, { cantidad: 4, estado: 'pagado' }, actor, 'cajero'), { status: 400 });
  await servicio.editar(p.id, { estado: 'pagado' }, actor, 'cajero');
  assert.equal(p.estado, 'pagado');
});
test('pedido con dos productos calcula importes en el servidor', async t => {
  preparar(t);
  t.mock.method(Mesa, 'findByIdAndUpdate', async () => ({}));
  const p = await servicio.crear({ mesaId: id(), productos: [
    { platilloId: id(), cantidad: 2 }, { platilloId: id(), cantidad: 3 }
  ] }, actor);
  assert.equal(p.total, 150);
  assert.equal(p.productos.length, 2);
});
test('rechaza renglones repetidos incluso al cambiar mayúsculas', () => {
  const entrada = { mesaId: actor.toString(), productos: [
    { platilloId: producto.toString(), cantidad: 1 },
    { platilloId: producto.toString().toUpperCase(), cantidad: 1 }
  ] };
  assert.ok(alta.validate(entrada).error);
});
