import Catalogo from '../components/Catalogo.jsx';
import { mesas } from '../services/recursos.js';
const campos = [
  { id:'numero', etiqueta:'Número de mesa', tipo:'number', min:1, step:1 },
  { id:'capacidad', etiqueta:'Capacidad', tipo:'number', min:1, step:1 },
  { id:'ubicacion', etiqueta:'Ubicación', tipo:'text' }
];
export default function Mesas() {
  return <Catalogo titulo="Mesas" singular="mesa" api={mesas} campos={campos}
    describir={m => 'Mesa ' + m.numero} fila={m => m.ubicacion + ' · ' + m.capacidad + ' lugares'}/>;
}
