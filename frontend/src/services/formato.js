// Flujo secuencial permitido para los estados de una comanda
export const estados = ["pendiente", "preparando", "entregado", "pagado"];

// Formateador reutilizable de moneda local en pesos mexicanos
const pesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

// Convierte un monto numérico a formato de moneda ($0.00)
export const moneda = (valor) => pesos.format(valor);

// Formatea marcas de tiempo ISO a fecha y hora corta local (dd/mm/aa, hh:mm)
export const fecha = (valor) =>
  new Date(valor).toLocaleString("es-MX", {
    dateStyle: "short",
    timeStyle: "short",
  });
