//Configuración principal de la aplicación Express.
const express = require('express');
const cors = require('cors');
const { fallo, errores } = require('./middlewares/http.cjs');

const app = express();

// Permite peticiones únicamente desde el origen configurado para el frontend (Vite)
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));

// Habilita lectura de cuerpos JSON con límite de 100kb para evitar cargas excesivas
app.use(express.json({ limit: '100kb' }));

// Ruta pública de comprobación de estado de la API
app.get('/api/v1/health', (req, res) => res.json({ estado: 'ok' }));

// Montaje de módulos de rutas bajo el prefijo /api/v1
app.use('/api/v1', require('./routes/auth.cjs'));
app.use('/api/v1', require('./routes/catalogos.cjs'));
app.use('/api/v1/pedidos', require('./routes/pedidos.cjs'));
// Administración de empleados y asignación de permisos.
app.use('/api/v1/empleados', require('./routes/empleados.cjs'));

// Captura cualquier ruta no definida y delega un error 404 al middleware de errores
app.use((req, res, next) => next(fallo(404, 'Ruta inexistente')));

// Middleware centralizado de manejo de errores
app.use(errores);

module.exports = app;