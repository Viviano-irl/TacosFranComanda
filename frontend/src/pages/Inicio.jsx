import { useOutletContext } from 'react-router-dom';
import { Link } from "react-router-dom";
import { pedidos } from "../services/recursos.js";
import { useConsulta } from "../services/hooks.js";
import { Espera, Estado, Titulo } from "../components/Comun.jsx";
import { estados, moneda } from "../services/formato.js";

// Tablero principal con tarjetas métricas por estado y accesos rápidos a pedidos recientes
export default function Inicio() {
  const { rol } = useOutletContext();
  const consulta = useConsulta("resumen", pedidos.resumen, 5000);
  return (
    <>
      <Titulo
        titulo="Tablero de comandas"
        accion={["admin", "mesero"].includes(rol) &&
          <Link className="boton primario" to="/pedidos/nuevo">
            + Tomar comanda
          </Link>
        }
      />
      <Espera consulta={consulta}>
        {({ recientes, grupos }) => (
          <>
            <section aria-label="Totales por estado" className="metricas">
              {/* Cada tarjeta enlaza al listado de comandas filtrado por ese estado */}
              {estados.map((s, i) => (
                <Link className="metrica" key={s} to={"/pedidos?estado=" + s}>
                  <Estado valor={s} />
                  <strong>{grupos[i].total}</strong>
                </Link>
              ))}
            </section>
            <div className="subtitulo">
              <h2>Últimas comandas</h2>
              <Link to="/pedidos">Ver todas →</Link>
            </div>
            {recientes.items.length ? (
              <div className="lista panel">
                {recientes.items.map((p) => (
                  <Link className="fila" key={p._id} to={"/pedidos/" + p._id}>
                    <div>
                      <strong>Mesa {p.mesaId?.numero}</strong>
                      <small>
                        {p.productos?.length ? p.productos.map(x => x.cantidad + ' × ' + x.nombre).join(', ')
                          : p.cantidad + ' × ' + (p.nombrePlatillo ?? p.platilloId?.nombre)}
                      </small>
                    </div>
                    <Estado valor={p.estado} />
                    <b>{moneda(p.total)}</b>
                    <span>›</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="aviso">
                Todavía no hay comandas. Toma la primera con el botón de arriba.
              </p>
            )}
          </>
        )}
      </Espera>
    </>
  );
}
