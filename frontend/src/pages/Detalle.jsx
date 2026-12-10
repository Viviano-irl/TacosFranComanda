import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { pedidos } from '../services/recursos.js';
import { useConsulta, useAccion } from '../services/hooks.js';
import { ErrorApi, Espera, Estado, Titulo } from '../components/Comun.jsx';
import { estados, moneda, fecha } from '../services/formato.js';
export default function Detalle() {
  const { id } = useParams(); const nav = useNavigate(); const a = useAccion();
  const consulta = useConsulta(id, useCallback(()=>pedidos.detalle(id),[id]));
  return <><Link to="/pedidos">← Comandas</Link><Titulo titulo="Detalle de comanda"/>
    <Espera consulta={consulta}>{p=>{
      const siguiente = estados[estados.indexOf(p.estado)+1];
      return <article className="ticket detalle"><div className="acciones"><strong>TACOS FRAN</strong><Estado valor={p.estado}/></div>
      <p className="folio">{p.folio}</p><p>{fecha(p.fecha)}</p><h2>Mesa {p.mesaId?.numero} · {p.mesaId?.ubicacion}</h2>
      <p>{p.cantidad} × {p.platilloId?.nombre} · {moneda(p.precioUnitario)} c/u</p>
      {p.notas && <p><b>Notas:</b> {p.notas}</p>}<p className="total">Total <strong>{moneda(p.total)}</strong></p>
      <ErrorApi mensaje={a.error}/><fieldset disabled={a.ocupado}><div className="acciones">
      {siguiente && <button className="primario" onClick={()=>a.ejecutar(async()=>{ await pedidos.editar(id,{estado:siguiente}); consulta.recargar(); })}>
      {a.ocupado?'Procesando…':'Marcar como '+siguiente}</button>}
      <Link to={'/pedidos/'+id+'/editar'}>Editar</Link><button className="peligro" onClick={()=>{
        if(window.confirm('¿Eliminar la comanda de Mesa '+p.mesaId?.numero+'?')) a.ejecutar(async()=>{ await pedidos.borrar(id); nav('/pedidos',{replace:true}); });
      }}>Eliminar</button></div></fieldset></article>;
    }}</Espera></>;
}
