const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');
const key = 'tacosfran.sesion';
export const sesion = {
  leer: () => localStorage.getItem(key),
  guardar: token => localStorage.setItem(key, token),
  salir: () => localStorage.removeItem(key)
};
export async function solicitar(ruta, metodo = 'GET', datos) {
  const token = sesion.leer();
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (datos !== undefined) headers['Content-Type'] = 'application/json';
  let respuesta;
  try {
    respuesta = await fetch(BASE + ruta, { method: metodo, headers, body: JSON.stringify(datos) });
  } catch {
    throw new Error('No se pudo conectar con la API. Revisa la conexión e inténtalo otra vez.');
  }
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token && sesion.leer() === token && ruta !== '/auth/login') {
      sesion.salir();
      window.dispatchEvent(new Event('sesion-vencida'));
    }
    throw new Error(cuerpo.error || 'Error HTTP ' + respuesta.status);
  }
  return cuerpo;
}
