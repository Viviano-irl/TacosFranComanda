import Catalogo from '../components/Catalogo.jsx';
import { platillos } from '../services/recursos.js';

// Define los campos para crear o editar un platillo. El precio se captura
// en pesos mexicanos y la casilla indica si se puede pedir el platillo.
const campos = [
  { id: 'nombre', etiqueta: 'Nombre', tipo: 'text', largo: 100 },
  { id: 'categoria', etiqueta: 'Categoría', opciones: ['tacos', 'bebidas', 'extras'] },
  { id: 'precio', etiqueta: 'Precio (MXN)', tipo: 'number', min: 0.01, max: 100000, step: 0.01 },
  { id: 'disponible', etiqueta: 'Disponible para pedidos', tipo: 'checkbox' }
];

export default function Menu() {
  // Reutiliza el catálogo con el servicio de platillos. Cada tarjeta muestra
  // el nombre y debajo el precio, la categoría
  // y la disponibilidad.
  return (
    <Catalogo
      titulo="Menú"
      singular="platillo"
      api={platillos}
      campos={campos}
      describir={p => p.nombre}
      fila={p => '$' + p.precio.toFixed(2) + ' · ' + p.categoria + ' · ' +
        (p.disponible ? 'Disponible' : 'Agotado')}
    />
  );
}