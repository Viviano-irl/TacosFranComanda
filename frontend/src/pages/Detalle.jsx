import { useOutletContext } from 'react-router-dom';
import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { pedidos } from "../services/recursos.js";
import { useConsulta, useAccion } from "../services/hooks.js";
import { ErrorApi, Espera, Estado, Titulo } from "../components/Comun.jsx";
import { estados, moneda, fecha } from "../services/formato.js";

// Vista tipo ticket con el desglose de la comanda, avance de estado y borrado
export default function Detalle() {
  const usuario = useOutletContext();
  const { id } = useParams();
  const nav = useNavigate();
  const a = useAccion();

  // Obtiene los datos actualizados de la comanda por su identificador de ruta
  const consulta = useConsulta(
    id,
    useCallback(() => pedidos.detalle(id), [id]),
  );

  return (
    <>
      <Link to="/pedidos">← Comandas</Link>
      <Titulo titulo="Detalle de comanda" />
      <Espera consulta={consulta}>
        {(p) => {
          // Calcula el siguiente paso en el flujo (pendiente -> preparando -> entregado -> pagado)
          const siguiente = estados[estados.indexOf(p.estado) + 1];

          const admin = usuario.rol === 'admin';
          const modificar = admin || (usuario.rol === 'mesero' &&
            p.creadoPor === usuario._id && p.estado === 'pendiente');
          const avanzar = admin || (usuario.rol === 'cocina' &&
            ['preparando', 'entregado'].includes(siguiente)) ||
            (usuario.rol === 'cajero' && siguiente === 'pagado');
          return (
            <article className="ticket detalle">
              <div className="acciones">
                <strong>TACOS FRAN</strong>
                <Estado valor={p.estado} />
              </div>
              <p className="folio">{p.folio}</p>
              <p>{fecha(p.fecha)}</p>
              <h2>
                Mesa {p.mesaId?.numero} · {p.mesaId?.ubicacion}
              </h2>
              {p.productos?.length ? p.productos.map(x => (
                <p key={x.platilloId}>{x.cantidad} × {x.nombre} · {moneda(x.precioUnitario)} c/u
                  <strong> = {moneda(x.subtotal)}</strong></p>
              )) : <p>{p.cantidad} × {p.nombrePlatillo ?? p.platilloId?.nombre} · {moneda(p.precioUnitario)} c/u</p>}
              {p.notas && (
                <p>
                  <b>Notas:</b> {p.notas}
                </p>
              )}
              <p className="total">
                Total <strong>{moneda(p.total)}</strong>
              </p>
              <ErrorApi mensaje={a.error} />
              {p.estado === "pagado" ? (
                <p role="status">Venta pagada. Ticket de solo lectura.</p>
              ) : <fieldset disabled={a.ocupado}>
                <div className="acciones">
                  {/* Avanza el estado en el servidor y recarga el ticket; desaparece al llegar a pagado */}
                  {avanzar && siguiente && (
                    <button
                      className="primario"
                      onClick={() =>
                        a.ejecutar(async () => {
                          await pedidos.editar(id, { estado: siguiente });
                          consulta.recargar();
                        })
                      }>
                      {a.ocupado ? "Procesando…" : "Marcar como " + siguiente}
                    </button>
                  )}
                  {modificar && <Link to={"/pedidos/" + id + "/editar"}>Editar</Link>}

                  {/* Pide confirmación antes de eliminar la comanda y redirige al listado */}
                  {admin && <button
                    className="peligro"
                    onClick={() => {
                      if (
                        window.confirm(
                          "¿Eliminar la comanda de Mesa " +
                            p.mesaId?.numero +
                            "?",
                        )
                      )
                        a.ejecutar(async () => {
                          await pedidos.borrar(id);
                          nav("/pedidos", { replace: true });
                        });
                    }}>
                    Eliminar
                  </button>}
                </div>
              </fieldset>}
            </article>
          );
        }}
      </Espera>
    </>
  );
}
