const mongoose = require('mongoose');
const conectar = require('../src/config/db.cjs');
const Mesa = require('../src/models/Mesa.cjs');

async function cargarMesa() {
  await conectar();
  await Mesa.init();
  const mesa = await Mesa.findOneAndUpdate(
    { numero: 1 },
    { $setOnInsert: { numero: 1, capacidad: 4, ubicacion: 'Terraza' } },
    { upsert: true, new: true, runValidators: true }
  );
  console.log('Mesa guardada:', mesa.id, mesa.ubicacion);
}

cargarMesa()
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());