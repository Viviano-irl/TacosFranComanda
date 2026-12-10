import { useState } from 'react';
import { useOutletContext, Navigate } from 'react-router-dom';

import { empleados } from '../services/recursos.js';
import { useAccion, useConsulta } from '../services/hooks.js';

import {
  Campo,
  ErrorApi,
  Espera,
  Titulo
} from '../components/Comun.jsx';

const roles = [
  'mesero',
  'cocina',
  'cajero',
  'admin',
  'pendiente'
];

// Comprueba los permisos antes de cargar el panel.
export default function Empleados() {
  const usuario = useOutletContext();

  if (usuario.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <PanelEmpleados usuario={usuario} />;
}

// Panel de registro, autorización y administración del personal.
function PanelEmpleados({ usuario }) {
  const consulta = useConsulta('empleados', empleados.lista);
  const accion = useAccion();

  const [formulario, mostrarFormulario] = useState(false);
  const [mensaje, informar] = useState('');
  const [busqueda, buscar] = useState('');

  // Registra un empleado con el rol seleccionado.
  function guardar(e) {
    e.preventDefault();

    const datos = Object.fromEntries(
      new FormData(e.currentTarget)
    );

    accion.ejecutar(async () => {
      informar('');

      datos.nombre = datos.nombre.trim();
      datos.email = datos.email.trim();

      if (!datos.nombre) {
        throw new Error('Escribe el nombre del empleado');
      }

      if (new TextEncoder().encode(datos.password).length > 72) {
        throw new Error('Contraseña demasiado larga');
      }

      await empleados.crear(datos);

      mostrarFormulario(false);
      informar('Empleado registrado correctamente.');
      consulta.recargar();
    });
  }

  // Solicita confirmación antes de cambiar los permisos.
  function cambiarRol(empleado, rol) {
    if (empleado.rol === rol) return;

    if (!window.confirm(
      '¿Asignar el rol ' + rol + ' a ' + empleado.nombre + '?'
    )) return;

    accion.ejecutar(async () => {
      informar('');

      await empleados.actualizar(empleado._id, { rol });

      informar('Rol actualizado correctamente.');
      consulta.recargar();
    });
  }

  // Activa o suspende una cuenta conservando sus datos.
  function cambiarEstado(empleado) {
    const activo = empleado.activo === false;

    const texto = activo ? 'activar' : 'desactivar';

    if (!window.confirm(
      '¿Deseas ' + texto + ' a ' + empleado.nombre + '?'
    )) return;

    accion.ejecutar(async () => {
      informar('');

      await empleados.actualizar(empleado._id, { activo });

      informar('Estado de cuenta actualizado.');
      consulta.recargar();
    });
  }

  return (
    <>
      <Titulo
        titulo="Empleados"
        accion={
          <button
            className="primario"
            disabled={accion.ocupado}
            onClick={() => {
              mostrarFormulario(true);
              informar('');
            }}
          >
            + Nuevo empleado
          </button>
        }
      />

      <ErrorApi mensaje={accion.error} />

      {mensaje && <p role="status">{mensaje}</p>}

      {/* Formulario de registro administrativo */}
      {formulario && (
        <form className="panel form" onSubmit={guardar}>
          <h2>Registrar empleado</h2>

          <fieldset disabled={accion.ocupado}>
            <Campo nombre="Nombre completo">
              <input
                name="nombre"
                required
                maxLength={80}
              />
            </Campo>

            <Campo nombre="Correo electrónico">
              <input
                name="email"
                type="email"
                required
              />
            </Campo>

            <Campo nombre="Contraseña">
              <input
                name="password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                required
              />
            </Campo>

            <Campo nombre="Rol">
              <select name="rol" defaultValue="mesero">
                {roles.map(rol => (
                  <option key={rol} value={rol}>
                    {rol}
                  </option>
                ))}
              </select>
            </Campo>

            <div className="acciones">
              <button className="primario">
                {accion.ocupado ? 'Guardando…' : 'Registrar'}
              </button>

              <button
                type="button"
                onClick={() => mostrarFormulario(false)}
              >
                Cancelar
              </button>
            </div>
          </fieldset>
        </form>
      )}

      {/* Búsqueda de empleados por nombre o correo */}
      <Campo nombre="Buscar empleado">
        <input
          type="search"
          placeholder="Nombre o correo electrónico"
          value={busqueda}
          onChange={e => buscar(e.target.value)}
        />
      </Campo>

      {/* Listado de cuentas y controles administrativos */}
      <Espera consulta={consulta}>
        {items => {
          const filtro = busqueda.trim().toLowerCase();

          const resultados = items.filter(u =>
            u.nombre.toLowerCase().includes(filtro) ||
            u.email.toLowerCase().includes(filtro)
          );

          if (!resultados.length) {
            return (
              <p className="aviso">
                No se encontraron empleados.
              </p>
            );
          }

          return (
            <ul className="catalogo">
              {resultados.map(u => (
                <li className="panel" key={u._id}>
                  <h2>{u.nombre}</h2>

                  <p style={{ overflowWrap: 'anywhere' }}>
                    {u.email}
                  </p>

                  <p>
                    <strong>Estado: </strong>
                    {u.activo === false
                      ? 'Desactivado'
                      : u.rol === 'pendiente'
                        ? 'Pendiente de aprobación'
                        : 'Activo'}
                  </p>

                  <Campo nombre="Rol asignado">
                    <select
                      value={u.rol || 'pendiente'}
                      disabled={
                        accion.ocupado ||
                        u._id === usuario._id
                      }
                      onChange={e =>
                        cambiarRol(u, e.target.value)
                      }
                    >
                      {roles.map(rol => (
                        <option key={rol} value={rol}>
                          {rol}
                        </option>
                      ))}
                    </select>
                  </Campo>

                  {u._id === usuario._id ? (
                    <p>Tu cuenta</p>
                  ) : (
                    <button
                      className={
                        u.activo === false
                          ? 'primario'
                          : 'peligro'
                      }
                      disabled={accion.ocupado}
                      onClick={() => cambiarEstado(u)}
                    >
                      {u.activo === false
                        ? 'Reactivar cuenta'
                        : 'Desactivar cuenta'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          );
        }}
      </Espera>
    </>
  );
}