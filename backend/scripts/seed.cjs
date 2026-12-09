const mongoose = require('mongoose');
const conectar = require('../src/config/db.cjs');
const Mesa = require('../src/models/Mesa.cjs');
const Platillo = require('../src/models/Platillo.cjs');
const { Pedido, estados } = require('../src/models/Pedido.cjs');

async function seed() {
  await conectar();
  await Promise.all([Mesa.init(), Platillo.init(), Pedido.init()]);
  await mongoose.connection.transaction(async session => {
    const mesas = [], platos = [];
    for (const numero of [1, 2, 3]) {
      const mesa = await Mesa.findOneAndUpdate({ numero },
        { $setOnInsert: { numero, capacidad: 4, ubicacion: 'Salon' }, $inc: { __v: 1 } },
        { upsert: true, new: true, session, setDefaultsOnInsert: false });
      mesas.push(mesa);
    }
    for (const [nombre, categoria, precio] of [
      ['Pastor demo', 'tacos', 20], ['Agua demo', 'bebidas', 18],
      ['Queso demo', 'extras', 10]
    ]) {
      const plato = await Platillo.findOneAndUpdate({ nombre },
        { $setOnInsert: { nombre, categoria, precio, disponible: true }, $inc: { __v: 1 } },
        { upsert: true, new: true, session, setDefaultsOnInsert: false });
      platos.push(plato);
    }
    for (let i = 0; i < 15; i++) {
      const folio = 'DEMO-' + String(i + 1).padStart(2, '0');
      const plato = platos[i % platos.length], cantidad = i % 4 + 1;
      const datos = { folio, mesaId: mesas[i % 3]._id, platilloId: plato._id,
        cantidad, notas: 'Pedido demostrativo', precioUnitario: plato.precio,
        total: Math.round(plato.precio * 100) * cantidad / 100,
        estado: estados[i % 4], fecha: new Date() };
      await Pedido.updateOne({ folio }, { $setOnInsert: datos }, { upsert: true, session });
    }
  });
  console.log('15 folios DEMO preparados');
}
seed().catch(err => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
