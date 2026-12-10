import { useCallback, useEffect, useState } from "react";

// Ejecuta una consulta asíncrona vinculada a una clave y descarta respuestas de peticiones obsoletas
// La clave identifica los datos vigentes cuando cambia una ruta o un filtro.
export function useConsulta(clave, cargar, intervalo = 0) {
  const [revision, actualizar] = useState(0);
  const [resultado, guardar] = useState(null);

  useEffect(() => {
    let vigente = true;
    let temporizador;
    async function consultar() {
      try {
        const datos = await cargar();
        if (vigente) guardar({ clave, revision, datos });
      } catch (e) {
        if (vigente) guardar({ clave, revision, error: e.message });
      } finally {
        if (vigente && intervalo) temporizador = setTimeout(consultar, intervalo);
      }
    }
    consultar();
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
  }, [clave, cargar, revision, intervalo]);

  // Incrementa la revisión para forzar una nueva carga con la misma clave
  const recargar = useCallback(() => actualizar((n) => n + 1), []);
  const actual = resultado?.clave === clave && resultado.revision === revision;
  return { ...(actual ? resultado : {}), cargando: !actual, recargar };
}

// Controla el estado de carga y captura mensajes de error al enviar formularios o acciones
export function useAccion() {
  const [ocupado, marcar] = useState(false);
  const [error, avisar] = useState("");

  async function ejecutar(fn) {
    marcar(true);
    avisar("");
    try {
      await fn();
    } catch (e) {
      avisar(e.message);
    } finally {
      marcar(false);
    }
  }

  return { ocupado, error, ejecutar };
}
