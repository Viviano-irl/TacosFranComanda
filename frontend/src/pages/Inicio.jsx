import { Link } from "react-router-dom";
import { pedidos } from "../services/recursos.js";
import { useConsulta } from "../services/hooks.js";
import { Espera, Estado, Titulo } from "../components/Comun.jsx";
import { estados, moneda } from "../services/formato.js";

// Obtiene en paralelo las 5 comandas más recientes y el conteo total por cada estado
async function cargar() {
  const [recientes, ...grupos] = await Promise.all([
    pedidos.buscar({ limit: 5 }),
    ...estados.map((estado) => pedidos.buscar({ estado, limit: 1 })),
  ]);
  return { recientes, grupos };
}

// Tablero principal con tarjetas métricas por estado y accesos rápidos a pedidos recientes
export default function Inicio() {
  const consulta = useConsulta("resumen", cargar);
  return (
    <>
      <Titulo
        titulo="Tablero de comandas"
        accion={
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
                        {p.cantidad} × {p.platilloId?.nombre}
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
