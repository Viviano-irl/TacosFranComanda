import { useState } from 'react';
import { Campo, ErrorApi, Espera, Titulo } from './Comun.jsx';
import { useAccion, useConsulta } from '../services/hooks.js';
export default function Catalogo({ titulo, singular, api, campos, describir, fila }) {
  const consulta = useConsulta(titulo, api.lista);
  const accion = useAccion();
  const [edicion, editar] = useState(null);
  const [aviso, avisar] = useState('');
  function guardar(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    accion.ejecutar(async () => {
      avisar('');
      const valores = {};
      for (const campo of campos) {
        const valor = data.get(campo.id);
        valores[campo.id] = campo.tipo === 'checkbox' ? valor !== null :
          campo.tipo === 'number' ? Number(valor) : String(valor).trim();
        if (campo.tipo === 'text' && !valores[campo.id]) throw new Error('Revisa el campo ' + campo.etiqueta);
      }
      if (edicion._id) await api.editar(edicion._id, valores); else await api.crear(valores);
      editar(null); avisar('Cambios guardados.'); consulta.recargar();
    });
  }
  function borrar(item) {
    if (window.confirm('¿Eliminar ' + describir(item) + '?')) accion.ejecutar(async () => {
      avisar(''); await api.borrar(item._id); avisar('Registro eliminado.'); consulta.recargar();
    });
  }
  return <><Titulo titulo={titulo} accion={<button disabled={accion.ocupado} className="primario" onClick={() => { editar({}); avisar(''); }}>Agregar {singular}</button>}/>
    <ErrorApi mensaje={accion.error}/>{aviso && <p role="status">{aviso}</p>}
    {edicion && <form className="panel form" key={edicion._id || 'nuevo'} onSubmit={guardar}><h2>{edicion._id?'Editar':'Agregar'} {singular}</h2>
      <fieldset disabled={accion.ocupado}>{campos.map(c => <Campo key={c.id} nombre={c.etiqueta}>
      {c.opciones ? <select name={c.id} defaultValue={edicion[c.id] ?? c.opciones[0]}>{c.opciones.map(v=><option key={v}>{v}</option>)}</select> :
       c.tipo === 'checkbox' ? <input name={c.id} type="checkbox" defaultChecked={edicion[c.id] ?? true}/> :
       <input name={c.id} type={c.tipo} min={c.min} max={c.max} step={c.step} maxLength={c.largo} required defaultValue={edicion[c.id] ?? ''}/>}
      </Campo>)}<div className="acciones"><button className="primario">{accion.ocupado?'Guardando…':'Guardar'}</button>
      <button type="button" onClick={() => editar(null)}>Cancelar</button></div></fieldset></form>}
    <Espera consulta={consulta}>{items => items.length ? <ul className="catalogo">{items.map(item =>
      <li key={item._id} className="panel"><h2>{describir(item)}</h2><p>{fila(item)}</p>
      <div className="acciones"><button disabled={accion.ocupado} onClick={() => editar(item)}>Editar</button>
      <button className="peligro" disabled={accion.ocupado} onClick={() => borrar(item)}>Eliminar</button></div></li>)}</ul>
      : <p className="aviso">Aún no hay registros en este catálogo.</p>}</Espera></>;
}
