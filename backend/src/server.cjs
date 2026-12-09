const mongoose = require('mongoose');
const conectar = require('./config/db.cjs');
const app = require('./app.cjs');

async function iniciar() {
  if (!process.env.JWT_SECRET) throw new Error('Falta JWT_SECRET en backend/.env');
  await conectar();
  await Promise.all(Object.values(mongoose.models).map(modelo => modelo.init()));
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => console.log('API en puerto', port));
}
iniciar().catch(async error => {
  console.error('No se pudo iniciar:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
