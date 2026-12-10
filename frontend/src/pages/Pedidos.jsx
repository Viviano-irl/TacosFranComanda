import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { pedidos, mesas } from '../services/recursos.js';
import { useConsulta } from '../services/hooks.js';
import { Campo, Espera, Estado, Titulo } from '../components/Comun.jsx';
import { estados, moneda, fecha } from '../services/formato.js';
export default function Pedidos() {
  const [params, cambiar] = useSearchParams();
  const clave = params.toString();
  const consulta = useConsulta(clave, useCallback(() => pedidos.buscar({ limit: 8,
    ...Object.fromEntries(new URLSearchParams(clave)) }), [clave]));
  const opciones = useConsulta('mesas', mesas.lista);
  function filtrar(e) {
    e.preventDefault();
    const entradas = Array.from(new FormData(e.currentTarget)).filter(([,v]) => String(v).trim());
    cambiar(new URLSearchParams(entradas));
  }
  function pagina(n) { const copia = new URLSearchParams(params); copia.set('page', n); cambiar(copia); }
  return <><Titulo titulo="Comandas" accion={<Link className="boton primario" to="/pedidos/nuevo">+ Nueva comanda</Link>}/>
    <form key={clave} className="filtros panel" onSubmit={filtrar}>
    <Campo nombre="Buscar"><input name="q" placeholder="Folio o notas" maxLength="80" defaultValue={params.get('q') || ''}/></Campo>
    <Campo nombre="Estado"><select name="estado" defaultValue={params.get('estado') || ''}><option value="">Todos</option>{estados.map(s=><option key={s}>{s}</option>)}</select></Campo>
    <Espera consulta={opciones}>{items=><Campo nombre="Mesa"><select name="mesaId" defaultValue={params.get('mesaId') || ''}><option value="">Todas</option>
    {items.map(m=><option key={m._id} value={m._id}>Mesa {m.numero}</option>)}</select></Campo>}</Espera>
    <button>Filtrar</button><button type="button" onClick={e=>{ e.currentTarget.form.reset(); cambiar({}); }}>Limpiar</button></form>
    <Espera consulta={consulta}>{r=><>{r.items.length ? <div className="panel lista">
      {r.items.map(p=><Link className="fila" key={p._id} to={'/pedidos/'+p._id}>
      <div><strong>Mesa {p.mesaId?.numero} · {p.platilloId?.nombre}</strong><small>{p.folio} · {fecha(p.fecha)}</small></div>
      <Estado valor={p.estado}/><b>{moneda(p.total)}</b><span aria-hidden="true">›</span></Link>)}</div>
      : <p className="aviso">Sin comandas para esta consulta.</p>}
      <div className="paginador"><span>{r.total} resultados · Página {r.page} de {Math.max(1,r.paginas)}</span>
      <button disabled={r.page<=1} onClick={()=>pagina(r.page-1)}>Anterior</button>
      <button disabled={r.page>=r.paginas} onClick={()=>pagina(r.page+1)}>Siguiente</button></div></>}</Espera></>;
}
