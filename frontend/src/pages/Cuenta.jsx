import { Campo, ErrorApi, Titulo } from "../components/Comun.jsx";
import { usuarios } from "../services/recursos.js";
import { useAccion } from "../services/hooks.js";
import { useState } from "react";

// Permite actualizar los datos personales del usuario activo o eliminar su cuenta
export default function Cuenta({ usuario, cambiar, salir }) {
  const a = useAccion();
  const [mensaje, informar] = useState("");

  // Actualiza nombre, correo o contraseña; si cambia la clave, fuerza nuevo inicio de sesión
  function guardar(e) {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    a.ejecutar(async () => {
      informar("");
      datos.nombre = datos.nombre.trim();
      datos.email = datos.email.trim();
      if (!datos.nombre) throw new Error("Escribe tu nombre.");
      if (!datos.password) delete datos.password;
      else if (new TextEncoder().encode(datos.password).length > 72)
        throw new Error("La contraseña supera 72 bytes.");
      const editado = await usuarios.editar(usuario._id, datos);
      if (datos.password) salir();
      else {
        cambiar(editado);
        informar("Cambios guardados.");
      }
    });
  }

  return (
    <>
      <Titulo titulo="Mi cuenta" />
      <form className="panel form" onSubmit={guardar}>
        <fieldset disabled={a.ocupado}>
          <Campo nombre="Nombre">
            <input
              name="nombre"
              required
              maxLength="80"
              defaultValue={usuario.nombre}
            />
          </Campo>
          <Campo nombre="Correo">
            <input
              name="email"
              type="email"
              required
              defaultValue={usuario.email}
            />
          </Campo>
          <Campo nombre="Nueva contraseña (opcional)">
            <input
              name="password"
              type="password"
              minLength="8"
              autoComplete="new-password"
            />
          </Campo>
          <ErrorApi mensaje={a.error} />
          <p role="status">{mensaje}</p>
          <div className="acciones">
            <button className="primario">
              {a.ocupado ? "Procesando…" : "Guardar cambios"}
            </button>
            {/* Solicita confirmación antes de borrar definitivamente la cuenta del servidor */}
            <button
              type="button"
              className="peligro"
              onClick={() => {
                if (window.confirm("¿Eliminar tu cuenta y cerrar la sesión?"))
                  a.ejecutar(async () => {
                    await usuarios.borrar(usuario._id);
                    salir();
                  });
              }}>
              Eliminar cuenta
            </button>
          </div>
        </fieldset>
      </form>
    </>
  );
}
