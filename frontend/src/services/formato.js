export const estados = ['pendiente', 'preparando', 'entregado', 'pagado'];
const pesos = new Intl.NumberFormat('es-MX', { style:'currency', currency:'MXN' });
export const moneda = valor => pesos.format(valor);
export const fecha = valor => new Date(valor).toLocaleString('es-MX', { dateStyle:'short', timeStyle:'short' });
