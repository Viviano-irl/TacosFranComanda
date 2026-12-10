const mongoose = require('mongoose');
const { fallo } = require('../middlewares/http.cjs');

// Reutiliza las operaciones CRUD para mesas y platillos
// 'referencia' indica qué campo del pedido apunta al registro (mesaId o platilloId)
function catalogo(Model, referencia, orden) {
  // Devuelve el documento encontrado o genera un error 404 si el ID no existe
  async function existe(doc) {
    if (!doc) throw fallo(404, 'Registro inexistente');
    return doc;
  }

  return {
    // Ordena las mesas por número o los platillos por nombre, según el catálogo
    listar: () => Model.find().sort(orden),
    detalle: async id => existe(await Model.findById(id)),
    crear: datos => Model.create(datos),

    // Valida los cambios y devuelve el documento actualizado
    async editar(id, datos) {
      const opciones = { returnDocument: 'after', runValidators: true };
      if (referencia !== 'platilloId' || !datos.nombre) {
        return existe(await Model.findByIdAndUpdate(id, datos, opciones));
      }
      return mongoose.connection.transaction(async session => {
        const previo = await existe(await Model.findById(id).session(session));
        // Fijar el último nombre conocido de los tickets antiguos antes de renombrar.
        await mongoose.connection.collection('pedidos').updateMany(
          { platilloId: previo._id, nombrePlatillo: { $exists: false } },
          { $set: { nombrePlatillo: previo.nombre } }, { session }
        );
        return existe(await Model.findByIdAndUpdate(id, datos, { ...opciones, session }));
      });
    },

    async borrar(id) {
      // La transacción permite revertir el borrado si algún pedido usa el registro
      await mongoose.connection.transaction(async session => {
        const borrado = await Model.findByIdAndDelete(id, { session });
        await existe(borrado);

        // Busca el ID en mesaId o platilloId. Si lo encuentra, el error 409
        // cancela la transacción y el registro se conserva en el catálogo
        const filtro = referencia === 'platilloId'
          ? { $or: [{ platilloId: borrado._id }, { 'productos.platilloId': borrado._id }] }
          : { [referencia]: borrado._id };
        if (await mongoose.connection.collection('pedidos').findOne(filtro, { session })) {
          throw fallo(409, 'Hay pedidos que usan este registro');
        }
      });

      return { eliminado: id };
    }
  };
}

module.exports = catalogo;
