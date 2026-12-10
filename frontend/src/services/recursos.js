import { solicitar } from "./api.js";

// Genera las operaciones CRUD estándar para cualquier recurso REST de la API
function recurso(nombre) {
  const base = "/" + nombre;
  return {
    lista: () => solicitar(base),
    detalle: (id) => solicitar(base + "/" + id),
    crear: (datos) => solicitar(base, "POST", datos),
    editar: (id, datos) => solicitar(base + "/" + id, "PATCH", datos),
    borrar: (id) => solicitar(base + "/" + id, "DELETE"),
  };
}

// Clientes de los catálogos principales del sistema
export const mesas = recurso("mesas");
export const platillos = recurso("platillos");
export const usuarios = recurso("users");

// Endpoints específicos para autenticación y perfil del usuario activo
export const auth = {
  entrar: (datos) => solicitar("/auth/login", "POST", datos),
  registro: (datos) => solicitar("/auth/register", "POST", datos),
  yo: () => solicitar("/auth/me"),
  salir: () => solicitar("/auth/logout", "POST"),
};

// Extiende el CRUD de pedidos con búsqueda filtrada y paginada mediante query params
export const pedidos = {
  ...recurso("pedidos"),
  resumen: () => solicitar("/pedidos/resumen"),
  buscar: (filtros) => {
    const q = new URLSearchParams(
      Object.entries(filtros).filter(([, v]) => v !== "" && v != null),
    );
    return solicitar("/pedidos?" + q);
  },
};

// Servicio exclusivo para la administración de empleados.
export const empleados = {
  lista: () => solicitar('/empleados'),

  crear: datos => solicitar('/empleados', 'POST', datos),

  actualizar: (id, datos) =>
    solicitar('/empleados/' + id, 'PATCH', datos)
};