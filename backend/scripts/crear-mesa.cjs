//Script de prueba para insertar la Mesa 1 en MongoDB Atlas.
const mongoose = require('mongoose');
const conectar = require('../src/config/db.cjs');
const Mesa = require('../src/models/Mesa.cjs');

async function cargarMesa() {
  // Conectar a la base de datos y asegurar que existan los índices del modelo
  await conectar();
  await Mesa.init();

  // Inserta la Mesa 1 solo si no existe previamente en la colección
  const mesa = await Mesa.findOneAndUpdate(
    { numero: 1 },
    { $setOnInsert: { numero: 1, capacidad: 4, ubicacion: 'Terraza' } },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );

  console.log('Mesa guardada:', mesa.id, mesa.ubicacion);
}

// Ejecutar script y cerrar conexión al terminar
cargarMesa()
  .catch(error => {
    console.error(error.cause?.code || error.code || error.name);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
