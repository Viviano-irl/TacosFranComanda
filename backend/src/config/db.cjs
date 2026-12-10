//Configuración de la conexión a MongoDB Atlas mediante Mongoose.
const mongoose = require('mongoose');
require('dotenv').config();


async function conectar() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Define MONGODB_URI en backend/.env');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
}

module.exports = conectar;

// Si el archivo se ejecuta directamente (node src/config/db.cjs), realiza una prueba de conexión
if (require.main === module) {
  conectar()
    .then(() => console.log('Atlas conectado:', mongoose.connection.name))
    .catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}