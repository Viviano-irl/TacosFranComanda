// URL base de la API tomada de variables de entorno o local por defecto, sin barra final
const BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1"
).replace(/\/$/, "");
const key = "tacosfran.sesion";

// Administra el token JWT de sesión en el almacenamiento local del navegador
export const sesion = {
  leer: () => localStorage.getItem(key),
  guardar: (token) => localStorage.setItem(key, token),
  salir: () => localStorage.removeItem(key),
};

// Cliente HTTP centralizado: adjunta el token, serializa JSON y maneja errores de red o sesión
export async function solicitar(ruta, metodo = "GET", datos) {
  const token = sesion.leer();
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (datos !== undefined) headers["Content-Type"] = "application/json";

  let respuesta;
  try {
    respuesta = await fetch(BASE + ruta, {
      method: metodo,
      headers,
      body: JSON.stringify(datos),
    });
  } catch {
    throw new Error(
      "No se pudo conectar con la API. Revisa la conexión e inténtalo otra vez.",
    );
  }

  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    // Si la API responde 401 con token activo, limpia la sesión y avisa globalmente a la app
    if (
      respuesta.status === 401 &&
      token &&
      sesion.leer() === token &&
      ruta !== "/auth/login"
    ) {
      sesion.salir();
      window.dispatchEvent(new Event("sesion-vencida"));
    }
    throw new Error(cuerpo.error || "Error HTTP " + respuesta.status);
  }
  return cuerpo;
}
