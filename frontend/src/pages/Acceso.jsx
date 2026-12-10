import { Link, useNavigate } from "react-router-dom";
import { Campo, ErrorApi } from "../components/Comun.jsx";
import { auth } from "../services/recursos.js";
import { sesion } from "../services/api.js";
import { useAccion } from "../services/hooks.js";

// Pantalla compartida para inicio de sesión y registro de nuevas cuentas
export default function Acceso({ registro, entrar }) {
  const nav = useNavigate();
  const a = useAccion();

  // Valida la longitud de contraseña (límite de 72 bytes de bcrypt) y autentica o registra
  function enviar(e) {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    a.ejecutar(async () => {
      const email = datos.email.trim();
      if (new TextEncoder().encode(datos.password).length > 72)
        throw new Error("Usa una contraseña de hasta 72 bytes.");
      if (registro) {
        if (!datos.nombre.trim()) throw new Error("Escribe tu nombre.");
        await auth.registro({ ...datos, email, nombre: datos.nombre.trim() });
        nav("/login?registro=1", { replace: true });
        return;
      }
      // Guarda el JWT en localStorage y carga el perfil activo antes de entrar al tablero
      const r = await auth.entrar({ email, password: datos.password });
      sesion.guardar(r.token);
      entrar(r.usuario);
      nav("/", { replace: true });
    });
  }

  return (
    <main className="acceso">
      <section className="ticket">
        <div className="firma">TACOS FRAN</div>
        <h1>{registro ? "Crear cuenta" : "Entrar al turno"}</h1>
        {!registro &&
          new URLSearchParams(window.location.search).has("registro") && (
            <p role="status">Cuenta creada. Ya puedes entrar.</p>
          )}
        <form onSubmit={enviar}>
          <fieldset disabled={a.ocupado}>
            {registro && (
              <Campo nombre="Nombre">
                <input
                  name="nombre"
                  required
                  maxLength="80"
                  autoComplete="name"
                />
              </Campo>
            )}
            <Campo nombre="Correo">
              <input name="email" type="email" required autoComplete="email" />
            </Campo>
            <Campo nombre="Contraseña">
              <input
                name="password"
                type="password"
                minLength="8"
                required
                autoComplete={registro ? "new-password" : "current-password"}
              />
            </Campo>
            <ErrorApi mensaje={a.error} />
            <button className="primario">
              {a.ocupado
                ? "Procesando…"
                : registro
                  ? "Crear cuenta"
                  : "Iniciar sesión"}
            </button>
          </fieldset>
        </form>
        <Link to={registro ? "/login" : "/registro"}>
          {registro ? "Ya tengo cuenta" : "Registrar una cuenta"}
        </Link>
      </section>
    </main>
  );
}
