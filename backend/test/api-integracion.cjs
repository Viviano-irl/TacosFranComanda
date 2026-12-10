// Prueba de integración de TacosFranComanda. Requiere la API en ejecución
// y conectada a la base de datos de pruebas. Se ejecuta desde backend
// con npm.cmd run test:api.
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const base = process.env.API_URL || 'http://localhost:3000/api/v1';

test('sesion, catalogos, integridad, paginacion y ciclo de la comanda', async () => {
  // Esta marca permite identificar los datos de esta ejecución y buscar su pedido.
  assert.ok(process.env.TEST_ADMIN_TOKEN, 'Configura TEST_ADMIN_TOKEN en la terminal de pruebas');
  const marca = randomUUID();
  let token;

  // Envía la petición y compara el código HTTP recibido con el esperado.
  // Con privado = false se omite el token para probar el acceso sin sesión.
  async function http(metodo, ruta, esperado, datos, privado = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (privado && token) headers.Authorization = 'Bearer ' + token;
    const r = await fetch(base + ruta, { method: metodo, headers, body: JSON.stringify(datos) });
    const json = await r.json();
    assert.equal(r.status, esperado, metodo + ' ' + ruta + ' ' + (json.error || ''));
    return json;
  }

  for (const recurso of ['mesas', 'platillos', 'pedidos']) {
    await http('GET', '/' + recurso, 401, undefined, false);
    await http('GET', '/' + recurso + '/000000000000000000000000', 401, undefined, false);
  }

  // Registro: la respuesta debe omitir el hash de la contraseña.
  // Repetir el correo debe producir un conflicto (409).
  const cuenta = { nombre: 'Prueba', email: marca + '@example.com', password: 'Ensayo-' + marca };
  const u = await http('POST', '/auth/register', 201, cuenta);
  assert.equal(u.hash, undefined);
  await http('POST', '/auth/register', 409, cuenta);

  // Sesión: una clave incorrecta devuelve 401. Con la clave válida se obtiene
  // un token y /auth/me debe identificar al usuario que acaba de registrarse.
  await http('POST', '/auth/login', 401, { email: cuenta.email, password: 'ClaveErronea' });
  const cred = { email: cuenta.email, password: cuenta.password };
  token = (await http('POST', '/auth/login', 200, cred)).token;
  assert.equal((await http('GET', '/auth/me', 200))._id, u._id);
  await http('GET', '/users', 200);
  await http('PATCH', '/users/' + u._id, 200, { nombre: 'Mesa de prueba' });

  await http('GET', '/pedidos', 403);
  await http('PATCH', '/users/' + u._id, 400, { rol: 'admin' });
  const tokenCuenta = token;
  token = process.env.TEST_ADMIN_TOKEN;
  assert.ok(token, 'Falta TEST_ADMIN_TOKEN para la cuenta admin de pruebas');
  assert.equal((await http('GET', '/auth/me', 200)).rol, 'admin');

  // Mesas: prueba el alta sin sesión (401), la capacidad cero (400) y el número
  // duplicado (409). Una mesa válida se debe poder crear, consultar y editar.
  const mesa = { numero: Math.floor(Math.random() * 1e8) + 1000, capacidad: 4, ubicacion: marca };
  await http('POST', '/mesas', 401, mesa, false);
  await http('POST', '/mesas', 400, { ...mesa, capacidad: 0 });
  const m = await http('POST', '/mesas', 201, mesa);
  await http('GET', '/mesas/' + m._id, 200);
  await http('PATCH', '/mesas/' + m._id, 200, { capacidad: 6 });
  await http('POST', '/mesas', 409, mesa);

  // Comanda: una mesa inexistente debe producir 409. Con referencias válidas,
  // la API calcula el total de tres órdenes a 20 pesos cada una.
  const plato = { nombre: marca, categoria: 'tacos', precio: 20 };
  const p = await http('POST', '/platillos', 201, plato);
  const datos = { mesaId: m._id, platilloId: p._id, cantidad: 3, notas: marca };
  await http('POST', '/pedidos', 409, { ...datos, mesaId: '000000000000000000000000' });
  const pedido = await http('POST', '/pedidos', 201, datos);
  assert.equal(pedido.total, 60);

  // Integridad: el detalle debe incluir el número de la mesa. Mientras exista
  // el pedido, la API debe impedir que se eliminen su mesa y su platillo.
  const ruta = '/pedidos/' + pedido._id;
  assert.equal((await http('GET', ruta, 200)).mesaId.numero, mesa.numero);
  await http('DELETE', '/mesas/' + m._id, 409);
  await http('DELETE', '/platillos/' + p._id, 409);

  // Precio histórico: aunque el menú cambie a 25 pesos, la comanda conserva
  // el precio original de 20. Al subir la cantidad a cuatro, el total debe ser 80.
  await http('PATCH', '/platillos/' + p._id, 200, { precio: 25, nombre: marca + '-nuevo' });
  assert.equal((await http('PATCH', ruta, 200, { cantidad: 4 })).total, 80);

  const mismo = await http('PATCH', ruta, 200, { platilloId: p._id.toUpperCase() });
  assert.equal(mismo.total, 80);
  assert.equal(mismo.nombrePlatillo, marca);

  const resumen = await http('GET', '/pedidos/resumen', 200);
  assert.equal(resumen.grupos.length, 4);
  assert.ok(resumen.recientes.items.length <= 5);

  // Listado: combina la búsqueda por notas con los filtros de mesa y estado.
  // El primer resultado de la página solicitada debe ser el pedido de prueba.
  const lista = await http('GET', '/pedidos?q=' + marca + '&mesaId=' + m._id +
    '&estado=pendiente&page=1&limit=1', 200);
  assert.equal(lista.items[0]._id, pedido._id);

  // Estados: pasar directamente de pendiente a pagado debe producir 409.
  // Después se recorre la secuencia permitida hasta completar el cobro.
  await http('PATCH', ruta, 409, { estado: 'pagado' });
  for (const estado of ['preparando', 'entregado', 'pagado']) {
    await http('PATCH', ruta, 200, { estado });
  }

  // Los cobros quedan en la base de pruebas. Nunca se borran ventas pagadas.
  await http('PATCH', ruta, 409, { cantidad: 1 });
  await http('DELETE', ruta, 409);
  assert.equal((await http('GET', ruta, 200)).total, 80);
  const extra = await http('POST', '/platillos', 201, { ...plato, nombre: marca + '-extra', precio: 10 });
  const combo = await http('POST', '/pedidos', 201, { mesaId: m._id,
    productos: [{ platilloId: p._id, cantidad: 2 }, { platilloId: extra._id, cantidad: 3 }] });
  assert.equal(combo.total, 80);
  await http('DELETE', '/platillos/' + extra._id, 409);
  await http('DELETE', '/pedidos/' + combo._id, 200);
  await http('DELETE', '/platillos/' + extra._id, 200);
  const temporal = await http('POST', '/pedidos', 201, datos);
  await http('DELETE', '/pedidos/' + temporal._id, 200);
  await http('GET', '/pedidos/' + temporal._id, 404);

  token = tokenCuenta;
  // Cerrar sesión debe invalidar el token anterior. Se inicia una sesión nueva
  // para eliminar la cuenta temporal y completar la prueba.
  await http('POST', '/auth/logout', 200);
  await http('GET', '/auth/me', 401);
  token = (await http('POST', '/auth/login', 200, cred)).token;
  await http('DELETE', '/users/' + u._id, 200);
});
