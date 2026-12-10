import Catalogo from "../components/Catalogo.jsx";
import { mesas } from "../services/recursos.js";

// Define la estructura de campos para dar de alta o editar mesas del comedor
const campos = [
  { id: "numero", etiqueta: "Número de mesa", tipo: "number", min: 1, step: 1 },
  { id: "capacidad", etiqueta: "Capacidad", tipo: "number", min: 1, step: 1 },
  { id: "ubicacion", etiqueta: "Ubicación", tipo: "text" },
];

// Pantalla de administración del catálogo de mesas reutilizando el componente Catalogo
export default function Mesas() {
  return (
    <Catalogo
      titulo="Mesas"
      singular="mesa"
      api={mesas}
      campos={campos}
      describir={(m) => "Mesa " + m.numero}
      fila={(m) => m.ubicacion + " · " + m.capacidad + " lugares"}
    />
  );
}
