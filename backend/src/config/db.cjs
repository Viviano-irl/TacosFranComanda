//Configuración de la conexión a MongoDB Atlas mediante Mongoose.
const mongoose = require('mongoose');
require('dotenv').config();


async function conectar() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw Object.assign(new Error(), { code: 'FALTA_MONGODB_URI' });
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
}

module.exports = conectar;

// Si el archivo se ejecuta directamente (node src/config/db.cjs), realiza una prueba de conexión
if (require.main === module) {
  conectar()
    .then(() => console.log('Atlas conectado:', mongoose.connection.name))
    .catch(error => {
      console.error(error.cause?.code || error.code || error.name);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}
