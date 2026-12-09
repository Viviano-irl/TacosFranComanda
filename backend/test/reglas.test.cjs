// Pruebas unitarias de los esquemas Joi. Validan los datos en memoria
// y pueden ejecutarse sin levantar la API ni conectarse a MongoDB.
const test = require('node:test');
const assert = require('node:assert/strict');
const pedidos = require('../src/schemas/pedidos.cjs');
const { platillos, mesas } = require('../src/schemas/catalogos.cjs');
const { alta } = require('../src/schemas/user.cjs');

// Pedido de referencia con identificadores de 24 caracteres hexadecimales.
// Cada caso modifica un campo para probar una regla concreta.
const id = '012345678901234567890123';
const nuevo = { mesaId: id, platilloId: id, cantidad: 2 };

// Cada fila contiene el título, el esquema, los datos y el resultado esperado.
// true indica que Joi debe aceptar los datos; false indica que debe rechazarlos.
const casos = [
  // Alta de pedidos: el servidor calcula el total y exige cantidades e IDs válidos.
  ['alta de pedido valida', pedidos.alta, nuevo, true],
  ['total reservado al servidor', pedidos.alta, { ...nuevo, total: 1 }, false],
  ['cantidad positiva', pedidos.alta, { ...nuevo, cantidad: -1 }, false],
  ['id valido', pedidos.alta, { ...nuevo, mesaId: 'x' }, false],

  // Edición: se exige al menos un campo. Aquí se comprueba que 'pagado'
  // pertenece al catálogo de estados. El orden de transición se prueba en la API.
  ['patch vacio', pedidos.editar, {}, false],
  ['estado permitido', pedidos.editar, { estado: 'pagado' }, true],

  // Consulta: solicitar 999 pedidos por página excede el límite permitido.
  ['limite de pagina', pedidos.filtros, { limit: 999 }, false],

  // Catálogos y usuarios: se permite editar solo la capacidad de una mesa.
  // Se rechazan los precios negativos y el registro con solo el nombre.
  ['mesa parcial', mesas.editar, { capacidad: 5 }, true],
  ['precio invalido', platillos.editar, { precio: -1 }, false],
  ['registro incompleto', alta, { nombre: 'Prueba' }, false]
];

// Registra una prueba independiente por fila. La ausencia de un error de Joi
// equivale a true y se compara con el resultado esperado para ese caso.
for (const [titulo, schema, datos, correcto] of casos) {
  test(titulo, () => assert.equal(!schema.validate(datos).error, correcto));
}