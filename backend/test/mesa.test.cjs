/*
 * Modelo de pruebas para el alta de mesas.
 * Comprueba ocho casos: una mesa válida, seis combinaciones con valores
 * inválidos en número o capacidad y una mesa sin ubicación.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { altaMesa } = require('../src/schemas/mesa.cjs');
const base = { numero: 2, capacidad: 4, ubicacion: 'Terraza' };

test('acepta una mesa valida', () => {
  assert.equal(altaMesa.validate(base).error, undefined);
});

for (const campo of ['numero', 'capacidad']) {
  for (const valor of [0, -1, 1.5]) {
    test('rechaza ' + campo + ' igual a ' + valor, () => {
      const entrada = { ...base, [campo]: valor };
      assert.ok(altaMesa.validate(entrada).error);
    });
  }
}

test('exige una ubicacion', () => {
  assert.ok(altaMesa.validate({ numero: 2, capacidad: 4 }).error);
});