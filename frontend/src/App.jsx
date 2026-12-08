import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Mesas from './pages/Mesas.jsx';

function Inicio() {
  return <main><h1>Tacos Fran</h1><p>Gestión de comandas</p></main>;
}

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link>{' | '}
        <Link to="/mesas">Mesas</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/mesas" element={<Mesas />} />
        <Route path="*" element={<h1>Página no encontrada</h1>} />
      </Routes>
    </BrowserRouter>
  );
}