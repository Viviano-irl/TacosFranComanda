import { useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { mesas, platillos, pedidos } from "../services/recursos.js";
import { moneda } from "../services/formato.js";
import { useConsulta, useAccion } from "../services/hooks.js";
import { Campo, ErrorApi, Espera, Titulo } from "../components/Comun.jsx";

// Formulario controlado para crear una comanda nueva o editar una existente
function Editor({ datos, id }) {
  const [ms, ps, original] = datos;
  const actual = original?.platilloId?._id;

  // Filtra solo platillos disponibles, conservando el actual si está en edición
  const opciones = ps.filter((p) => p.disponible || p._id === actual);
  const [plato, elegir] = useState(actual || "");
  const [cantidad, contar] = useState(original?.cantidad || 1);

  // Respeta el precio histórico de la comanda si el platillo no cambió al editar
  const unitario =
    plato && plato === actual
      ? original.precioUnitario
      : ps.find((p) => p._id === plato)?.precio || 0;
  const nav = useNavigate();
  const a = useAccion();

  if (original?.estado === "pagado") {
    return <Link to={"/pedidos/" + id}>Venta pagada. Ver ticket</Link>;
  }

  // Normaliza los campos y envía la petición POST o PUT según exista el ID
  function enviar(e) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    a.ejecutar(async () => {
      const datos = {
        ...v,
        cantidad: Number(v.cantidad),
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
        <Campo nombre="Platillo">
          <select
            name="platilloId"
            required
            value={plato}
            onChange={(e) => elegir(e.target.value)}>
            <option value="">Selecciona un platillo</option>
            {opciones.map((p) => (
              <option key={p._id} value={p._id}>
                {p.nombre} ·{" "}
                {moneda(p._id === actual ? original.precioUnitario : p.precio)}
              </option>
            ))}
          </select>
        </Campo>
        <Campo nombre="Cantidad">
          <input
            name="cantidad"
            type="number"
            min="1"
            max="999"
            step="1"
            required
            value={cantidad}
            onChange={(e) => contar(e.target.value)}
          />
        </Campo>
        <Campo nombre="Notas para cocina">
          <textarea
            name="notas"
            maxLength="300"
            defaultValue={original?.notas || ""}
          />
        </Campo>
        {/* Cálculo en vivo del importe antes de confirmar el guardado */}
        <p className="total">
          Total estimado <strong>{moneda(unitario * Number(cantidad))}</strong>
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
