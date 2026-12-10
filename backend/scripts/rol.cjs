// Solo para quien administra la base. Verifica previamente el ID del empleado.
const mongoose = require('mongoose');
const conectar = require('../src/config/db.cjs');
const User = require('../src/models/User.cjs');

async function asignar() {
  const [id, rol] = process.argv.slice(2);
  if (!mongoose.isObjectIdOrHexString(id) || !User.schema.path('rol').enumValues.includes(rol)) {
    throw new Error('Usa node scripts/rol.cjs ID admin|mesero|cocina|cajero|pendiente');
  }
  await conectar();
  const u = await User.findByIdAndUpdate(id, { $set: { rol }, $inc: { versionSesion: 1 } },
    { returnDocument: 'after', runValidators: true });
  if (!u) throw new Error('Cuenta inexistente');
  console.log('Rol actualizado:', u._id, u.rol);
}
asignar().catch(e => {
  console.error(e.name === 'Error' && !e.message.includes('://') ? e.message : 'Revisa el acceso a MongoDB');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
