import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';

function Inicio() {
  return <main><h1>Tacos Fran</h1><p>Gestión de comandas</p></main>;
}

export default function App() {
  return (
    <BrowserRouter>
      <nav><Link to="/">Inicio</Link></nav>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="*" element={<h1>Página no encontrada</h1>} />
      </Routes>
    </BrowserRouter>
  );
}