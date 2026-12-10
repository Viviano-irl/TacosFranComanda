import { useOutletContext } from 'react-router-dom';
import { useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { mesas, platillos, pedidos } from "../services/recursos.js";
import { moneda } from "../services/formato.js";
import { useConsulta, useAccion } from "../services/hooks.js";
import { Campo, ErrorApi, Espera, Titulo } from "../components/Comun.jsx";

// Formulario controlado para crear una comanda nueva o editar una existente
function Editor({ datos, id }) {
  const usuario = useOutletContext();
  const [ms, ps, original] = datos;
  const anteriores = original?.productos?.length ? original.productos : original ? [{
    platilloId: original.platilloId._id, cantidad: original.cantidad,
    nombre: original.nombrePlatillo ?? original.platilloId.nombre,
    precioUnitario: original.precioUnitario
  }] : [];
  const [lineas, actualizar] = useState(() => anteriores.length
    ? anteriores.map(x => ({ platilloId: x.platilloId, cantidad: x.cantidad }))
    : [{ platilloId: '', cantidad: 1 }]);

  const opciones = ps.filter(p => p.disponible || anteriores.some(x => x.platilloId === p._id));
  const previo = id => anteriores.find(x => x.platilloId === id);
  const precio = id => previo(id)?.precioUnitario ?? ps.find(x => x._id === id)?.precio ?? 0;
  const total = lineas.reduce((s, l) => s + Math.round(precio(l.platilloId) * 100) * Number(l.cantidad), 0) / 100;
  function cambiar(i, valores) {
    actualizar(lista => lista.map((x, indice) => indice === i ? { ...x, ...valores } : x));
  }
  const nav = useNavigate();
  const a = useAccion();

  if (original?.estado === "pagado") {
    return <Link to={"/pedidos/" + id}>Venta pagada. Ver ticket</Link>;
  }

  if (usuario.rol !== 'admin' && (usuario.rol !== 'mesero' ||
      (original && (original.creadoPor !== usuario._id || original.estado !== 'pendiente')))) {
    return <p className="aviso">No tienes permiso para editar esta comanda.</p>;
  }

  // Normaliza los campos y envía la petición POST o PUT según exista el ID
  function enviar(e) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    a.ejecutar(async () => {
      const datos = {
        mesaId: v.mesaId,
        productos: lineas.map(x => ({ platilloId: x.platilloId, cantidad: Number(x.cantidad) })),
        notas: v.notas.trim(),
      };
      const pedido = id
        ? await pedidos.editar(id, datos)
        : await pedidos.crear(datos);
      nav("/pedidos/" + pedido._id, { replace: true });
    });
  }

  // Impide capturar comandas si aún no existen mesas o platillos activos en catálogo
  if (!ms.length || !opciones.length)
    return (
      <p className="aviso">
        Para tomar una comanda, agrega una <Link to="/mesas">mesa</Link> y un{" "}
        <Link to="/platillos">platillo disponible</Link>.
      </p>
    );

  return (
    <form className="panel form" onSubmit={enviar}>
      <fieldset disabled={a.ocupado}>
        <Campo nombre="Mesa">
          <select
            name="mesaId"
            required
            defaultValue={original?.mesaId?._id || ""}>
            <option value="">Selecciona una mesa</option>
            {ms.map((m) => (
              <option key={m._id} value={m._id}>
                Mesa {m.numero} · {m.ubicacion}
              </option>
            ))}
          </select>
        </Campo>
        {lineas.map((linea, i) => (
          <fieldset key={i}>
            <legend>Producto {i + 1}</legend>
            <Campo nombre="Platillo">
              <select value={linea.platilloId} required
                onChange={e => cambiar(i, { platilloId: e.target.value })}>
                <option value="">Selecciona un platillo</option>
                {opciones.map(p => <option key={p._id} value={p._id}
                  disabled={lineas.some((x, j) => i !== j && x.platilloId === p._id)}>
                  {previo(p._id)?.nombre ?? p.nombre} · {moneda(precio(p._id))}
                </option>)}
              </select>
            </Campo>
            <Campo nombre="Cantidad">
              <input type="number" min="1" max="999" step="1" required value={linea.cantidad}
                onChange={e => cambiar(i, { cantidad: e.target.value })}/>
            </Campo>
            {lineas.length > 1 && <button type="button"
              onClick={() => actualizar(lineas.filter((_, j) => j !== i))}>Quitar producto</button>}
          </fieldset>
        ))}
        <button type="button" disabled={lineas.length >= Math.min(opciones.length, 40)}
          onClick={() => actualizar([...lineas, { platilloId: '', cantidad: 1 }])}>Agregar producto</button>
        <Campo nombre="Notas para cocina">
          <textarea
            name="notas"
            maxLength="300"
            defaultValue={original?.notas || ""}
          />
        </Campo>
        {/* Cálculo en vivo del importe antes de confirmar el guardado */}
        <p className="total">
          Total estimado <strong>{moneda(total)}</strong>
        </p>
        <ErrorApi mensaje={a.error} />
        <div className="acciones">
          <button className="primario">
            {a.ocupado ? "Guardando…" : "Guardar comanda"}
          </button>
          <Link to={id ? "/pedidos/" + id : "/pedidos"}>Cancelar</Link>
        </div>
      </fieldset>
    </form>
  );
}

// Carga en paralelo mesas, platillos y el detalle del pedido si la ruta trae ID
export default function FormPedido() {
  const { id } = useParams();
  const consulta = useConsulta(
    id || "nuevo",
    useCallback(
      () =>
        Promise.all([
          mesas.lista(),
          platillos.lista(),
          id ? pedidos.detalle(id) : null,
        ]),
      [id],
    ),
  );
  return (
    <>
      <Titulo titulo={id ? "Editar comanda" : "Nueva comanda"} />
      <Espera consulta={consulta}>
        {(datos) => <Editor key={id || "nuevo"} id={id} datos={datos} />}
      </Espera>
    </>
  );
}
