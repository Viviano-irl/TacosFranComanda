import { useCallback, useEffect, useState } from 'react';
// La clave identifica los datos vigentes cuando cambia una ruta o un filtro.
export function useConsulta(clave, cargar) {
  const [revision, actualizar] = useState(0);
  const [resultado, guardar] = useState(null);
  useEffect(() => {
    let vigente = true;
    Promise.resolve().then(cargar).then(datos => {
      if (vigente) guardar({ clave, revision, datos });
    }).catch(e => {
      if (vigente) guardar({ clave, revision, error: e.message });
    });
    return () => { vigente = false; };
  }, [clave, cargar, revision]);
  const recargar = useCallback(() => actualizar(n => n + 1), []);
  const actual = resultado?.clave === clave && resultado.revision === revision;
  return { ...(actual ? resultado : {}), cargando: !actual, recargar };
}
export function useAccion() {
  const [ocupado, marcar] = useState(false);
  const [error, avisar] = useState('');
  async function ejecutar(fn) {
    marcar(true); avisar('');
    try { await fn(); } catch (e) { avisar(e.message); }
    finally { marcar(false); }
  }
  return { ocupado, error, ejecutar };
}
