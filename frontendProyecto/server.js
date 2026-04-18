const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./db');
const usersRoutes = require('./routes/users');
const cartRoutes = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Servir archivos estáticos del frontend

// Inicializar base de datos
initializeDatabase();

// Rutas
app.use('/api/users', usersRoutes);
app.use('/api/cart', cartRoutes);

// Ruta raíz para servir index.html
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Ruta para Inicio.html
app.get('/Inicio.html', (req, res) => {
  res.sendFile(__dirname + '/Inicio.html');
});

// Ruta para productos.html
app.get('/productos.html', (req, res) => {
  res.sendFile(__dirname + '/productos.html');
});

// Ruta para contacto.html
app.get('/contacto.html', (req, res) => {
  res.sendFile(__dirname + '/contacto.html');
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor EcoMarket corriendo en http://localhost:${PORT}`);
});