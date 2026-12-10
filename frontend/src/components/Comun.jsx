export function Titulo({ titulo, accion, detalle }) {
  return <header className="titulo"><div><h1>{titulo}</h1>{detalle && <p>{detalle}</p>}</div>{accion}</header>;
}
export function ErrorApi({ mensaje }) {
  return mensaje ? <p className="error" role="alert">{mensaje}</p> : null;
}
export function Espera({ consulta, children }) {
  if (consulta.error) return <div className="aviso"><ErrorApi mensaje={consulta.error}/>
    <button onClick={consulta.recargar}>Reintentar</button></div>;
  if (consulta.cargando) return <p className="aviso" role="status">Cargando…</p>;
  return children(consulta.datos);
}
export function Campo({ nombre, children }) {
  return <label className="campo"><span>{nombre}</span>{children}</label>;
}
export function Estado({ valor }) {
  return <span className={'estado ' + valor}>{valor}</span>;
}
