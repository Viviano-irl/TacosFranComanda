import { useCallback, useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";
import { auth } from "./services/recursos.js";
import { sesion } from "./services/api.js";
import { useAccion } from "./services/hooks.js";
import { ErrorApi } from "./components/Comun.jsx";
import Inicio from "./pages/Inicio.jsx";
import Acceso from "./pages/Acceso.jsx";
import Cuenta from "./pages/Cuenta.jsx";
import Mesas from "./pages/Mesas.jsx";
import Menu from "./pages/Menu.jsx";
import Pedidos from "./pages/Pedidos.jsx";
import FormPedido from "./pages/FormPedido.jsx";
import Detalle from "./pages/Detalle.jsx";
import Empleados from "./pages/empleados.jsx";

// Plantilla protegida con barra de navegación principal y cierre de sesión
function Shell({ usuario, salir }) {
  const a = useAccion();
  if (!usuario) return <Navigate to="/login" replace />;
  return (
    <>
      <header className="barra">
        <div className="barra-interior">
          <Link className="marca" to="/">
            <span className="monograma">TF</span> Tacos Fran
          </Link>
          <nav aria-label="Principal">
            {[
              ["/", "Inicio"],
              ["/pedidos", "Comandas"],
              ["/mesas", "Mesas"],
              ["/platillos", "Menú"],

              // Muestra la administración únicamente a los administradores.
              ...(usuario.rol === "admin"
                ? [["/empleados", "Empleados"]]
                : []),

            ].map(([url, label]) => (
              <NavLink key={url} end={url === "/"} to={url}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="sesion">
            <Link to="/cuenta">{usuario.nombre} ({usuario.rol})</Link>
            <button
              disabled={a.ocupado}
              onClick={() =>
                a.ejecutar(async () => {
                  await auth.salir();
                  salir();
                })
              }>
              {a.ocupado ? "Saliendo…" : "Salir"}
            </button>
          </div>
        </div>
      </header>
      <main className="contenido">
        <ErrorApi mensaje={a.error} />
        {usuario.rol === "pendiente" ? (
          <p className="aviso">Cuenta pendiente de autorización. Comparte tu ID con el administrador: {usuario._id}</p>
        ) : <Outlet context={usuario} />}
      </main>
    </>
  );
}

// Gestiona la sesión persistente, escucha expiraciones de token y define las rutas
function Aplicacion() {
  const [usuario, cambiar] = useState(null);
  const [espera, esperar] = useState(Boolean(sesion.leer()));
  const [error, informar] = useState("");
  const [intento, probar] = useState(0);
  const salir = useCallback(() => {
    sesion.salir();
    cambiar(null);
    esperar(false);
    informar("");
  }, []);

  // Verifica el token guardado al cargar la página y suscribe el cierre por sesión vencida
  useEffect(() => {
    let vivo = true;
    window.addEventListener("sesion-vencida", salir);
    if (sesion.leer())
      auth
        .yo()
        .then((u) => {
          if (vivo) cambiar(u);
        })
        .catch((e) => {
          if (vivo && sesion.leer()) informar(e.message);
        })
        .finally(() => {
          if (vivo) esperar(false);
        });
    return () => {
      vivo = false;
      window.removeEventListener("sesion-vencida", salir);
    };
  }, [salir, intento]);

  // Bloquea el renderizado mientras valida la sesión o permite reintentar si falla la API
  if (espera || error)
    return (
      <main className="acceso">
        <div className="ticket">
          {error ? (
            <>
              <ErrorApi mensaje={error} />
              <button
                onClick={() => {
                  informar("");
                  esperar(true);
                  probar((n) => n + 1);
                }}>
                Reintentar
              </button>{" "}
              <button onClick={salir}>Volver al acceso</button>
            </>
          ) : (
            <p role="status">Recuperando tu sesión…</p>
          )}
        </div>
      </main>
    );

  return (
    <Routes>
      {/* Rutas públicas de inicio de sesión y registro */}
      <Route
        path="/login"
        element={
          usuario ? (
            <Navigate to="/" replace />
          ) : (
            <Acceso key="login" entrar={cambiar} />
          )
        }
      />
      <Route
        path="/registro"
        element={
          usuario ? (
            <Navigate to="/" replace />
          ) : (
            <Acceso key="registro" registro entrar={cambiar} />
          )
        }
      />

      {/* Rutas privadas envueltas por la barra de navegación */}
      <Route element={<Shell usuario={usuario} salir={salir} />}>
        <Route index element={<Inicio />} />
        <Route path="mesas" element={<Mesas />} />
        <Route path="platillos" element={<Menu />} />
        <Route path="empleados" element={<Empleados />} />
        <Route path="pedidos" element={<Pedidos />} />
        <Route path="pedidos/nuevo" element={<FormPedido />} />
        <Route path="pedidos/:id" element={<Detalle />} />
        <Route path="pedidos/:id/editar" element={<FormPedido />} />
        <Route
          path="cuenta"
          element={<Cuenta usuario={usuario} cambiar={cambiar} salir={salir} />}
        />
      </Route>

      {/* Ruta comodín para direcciones inexistentes */}
      <Route
        path="*"
        element={
          <main className="acceso">
            <div className="ticket">
              <b>404</b>
              <h1>Página no encontrada</h1>
              <Link to="/">Volver al inicio</Link>
            </div>
          </main>
        }
      />
    </Routes>
  );
}

// Envuelve toda la aplicación dentro del enrutador basado en historial del navegador
export default function App() {
  return (
    <BrowserRouter>
      <Aplicacion />
    </BrowserRouter>
  );
}
