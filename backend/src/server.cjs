const express = require('express');
const conectar = require('./config/db.cjs');

const app = express();
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ estado: 'ok' });
});

const port = Number(process.env.PORT || 3000);

conectar()
  .then(() => {
    app.listen(port, () => console.log('API en puerto', port));
  })
  .catch(error => {
    console.error('No se pudo iniciar:', error.message);
    process.exitCode = 1;
  });