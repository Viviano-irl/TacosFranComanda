// Encabezado estándar de página con título, subtítulo opcional y botón de acción
export function Titulo({ titulo, accion, detalle }) {
  return (
    <header className="titulo">
      <div>
        <h1>{titulo}</h1>
        {detalle && <p>{detalle}</p>}
      </div>
      {accion}
    </header>
  );
}

// Alerta accesible para mostrar mensajes de error devueltos por la API
export function ErrorApi({ mensaje }) {
  return mensaje ? (
    <p className="error" role="alert">
      {mensaje}
    </p>
  ) : null;
}

// Gestiona los estados de error, carga y renderizado exitoso de una consulta
export function Espera({ consulta, children }) {
  if (consulta.error)
    return (
      <div className="aviso">
        <ErrorApi mensaje={consulta.error} />
        <button onClick={consulta.recargar}>Reintentar</button>
      </div>
    );
  if (consulta.cargando)
    return (
      <p className="aviso" role="status">
        Cargando…
      </p>
    );
  return children(consulta.datos);
}

// Etiqueta contenedora que asocia un nombre descriptivo con su control de formulario
export function Campo({ nombre, children }) {
  return (
    <label className="campo">
      <span>{nombre}</span>
      {children}
    </label>
  );
}

// Insignia visual estilizada según el estado actual de una comanda
export function Estado({ valor }) {
  return <span className={"estado " + valor}>{valor}</span>;
}
