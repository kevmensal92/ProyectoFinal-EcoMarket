const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Ruta a la base de datos
const dbPath = path.join(__dirname, 'eco-market.db');

// Crear conexión a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar a la base de datos:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite.');
  }
});

// Inicializar tablas
function initializeDatabase() {
  // Tabla de usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )
  `, (err) => {
    if (err) {
      console.error('Error creando tabla users:', err.message);
    } else {
      console.log('Tabla users creada o ya existe.');
    }
  });

  // Tabla de items del carrito
  db.run(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      productId INTEGER NOT NULL,
      cantidad INTEGER NOT NULL DEFAULT 1,
      nombreProducto TEXT,
      precioUnitario REAL,
      FOREIGN KEY(userId) REFERENCES users(id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creando tabla cart_items:', err.message);
    } else {
      console.log('Tabla cart_items creada o ya existe.');
    }
  });
}

// Función para cerrar la conexión
function closeDatabase() {
  db.close((err) => {
    if (err) {
      console.error('Error cerrando la base de datos:', err.message);
    } else {
      console.log('Conexión a la base de datos cerrada.');
    }
  });
}

module.exports = { db, initializeDatabase, closeDatabase };