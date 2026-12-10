import { solicitar } from './api.js';
function recurso(nombre) {
  const base = '/' + nombre;
  return {
    lista: () => solicitar(base),
    detalle: id => solicitar(base + '/' + id),
    crear: datos => solicitar(base, 'POST', datos),
    editar: (id, datos) => solicitar(base + '/' + id, 'PATCH', datos),
    borrar: id => solicitar(base + '/' + id, 'DELETE')
  };
}
export const mesas = recurso('mesas');
export const platillos = recurso('platillos');
export const usuarios = recurso('users');
export const auth = {
  entrar: datos => solicitar('/auth/login', 'POST', datos),
  registro: datos => solicitar('/auth/register', 'POST', datos),
  yo: () => solicitar('/auth/me'),
  salir: () => solicitar('/auth/logout', 'POST')
};
export const pedidos = {
  ...recurso('pedidos'),
  buscar: filtros => {
    const q = new URLSearchParams(Object.entries(filtros).filter(([,v]) => v !== '' && v != null));
    return solicitar('/pedidos?' + q);
  }
};
