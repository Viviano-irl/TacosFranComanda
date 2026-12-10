/**
 * Script semilla (seed) para poblar la base de datos con datos de demostración.
 * Crea o reutiliza 3 mesas, 3 platillos y 15 pedidos (DEMO-01 a DEMO-15) dentro de una transacción.
 */
const mongoose = require('mongoose');
const conectar = require('../src/config/db.cjs');
const Mesa = require('../src/models/Mesa.cjs');
const Platillo = require('../src/models/Platillo.cjs');
const { Pedido, estados } = require('../src/models/Pedido.cjs');

async function seed() {
  await conectar();
  // Asegurar índices únicos antes de iniciar la transacción
  await Promise.all([Mesa.init(), Platillo.init(), Pedido.init()]);

  await mongoose.connection.transaction(async session => {
    const mesas = [];
    const platos = [];

    // 1. Preparar las 3 mesas base
    for (const numero of [1, 2, 3]) {
      const mesa = await Mesa.findOneAndUpdate(
        { numero },
        {
          $setOnInsert: { numero, capacidad: 4, ubicacion: 'Salon' },
          $inc: { __v: 1 }
        },
        { upsert: true, returnDocument: 'after', session, setDefaultsOnInsert: false }
      );
      mesas.push(mesa);
    }

    // 2. Preparar los 3 platillos de demostración
    const catalogoDemo = [
      ['Pastor demo', 'tacos', 20],
      ['Agua demo', 'bebidas', 18],
      ['Queso demo', 'extras', 10]
    ];

    for (const [nombre, categoria, precio] of catalogoDemo) {
      const plato = await Platillo.findOneAndUpdate(
        { nombre },
        {
          $setOnInsert: { nombre, categoria, precio, disponible: true },
          $inc: { __v: 1 }
        },
        { upsert: true, returnDocument: 'after', session, setDefaultsOnInsert: false }
      );
      platos.push(plato);
    }

    // 3. Generar los 15 pedidos de muestra sin sobreescribir los que ya existan
    for (let i = 0; i < 15; i++) {
      const folio = 'DEMO-' + String(i + 1).padStart(2, '0');
      const plato = platos[i % platos.length];
      const cantidad = (i % 4) + 1;

      const datos = {
        folio,
        mesaId: mesas[i % 3]._id,
        platilloId: plato._id,
        cantidad,
        notas: 'Pedido demostrativo',
        nombrePlatillo: plato.nombre,
        precioUnitario: plato.precio,
        total: (Math.round(plato.precio * 100) * cantidad) / 100, // Evita imprecisiones decimales
        estado: estados[i % 4],
        fecha: new Date()
      };

      await Pedido.updateOne(
        { folio },
        { $setOnInsert: datos },
        { upsert: true, session }
      );
    }
  });

  console.log('15 folios DEMO preparados');
}

// Ejecutar seed y desconectar al finalizar
seed()
  .catch(err => {
    console.error(err.cause?.code || err.code || err.name);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
