/**
 * Punto de entrada del servidor backend.
 * Valida variables críticas, conecta a MongoDB Atlas, sincroniza índices y levanta Express.
 */
const mongoose = require('mongoose');
const conectar = require('./config/db.cjs');
const app = require('./app.cjs');

async function iniciar() {
  // Evita arrancar el servidor si no está configurada la clave para firmar tokens JWT
  if (!process.env.JWT_SECRET) {
    throw Object.assign(new Error(), { code: 'FALTA_JWT_SECRET' });
  }

  await conectar();

  // Asegura que los índices únicos de todos los modelos estén creados antes de aceptar peticiones
  await Promise.all(Object.values(mongoose.models).map(modelo => modelo.init()));

  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => console.log('API en puerto', port));
}

// Arranca la aplicación y cierra la conexión de forma limpia si ocurre un fallo al iniciar
iniciar().catch(async error => {
  console.error('No se pudo iniciar:', error.cause?.code || error.code || error.name);
  await mongoose.disconnect();
  process.exitCode = 1;
});
