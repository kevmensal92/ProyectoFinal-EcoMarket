const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db } = require('../db');

const router = express.Router();

// Clave secreta para JWT (en producción, usar variable de entorno)
const JWT_SECRET = 'eco-market-secret-key';

// Middleware para verificar token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' });
    }
    req.user = user;
    next();
  });
}

// POST /api/users/register
router.post('/register', async (req, res) => {
  const { nombre, correo, password } = req.body;

  if (!nombre || !correo || !password) {
    return res.status(400).json({ error: 'Nombre, correo y contraseña son requeridos' });
  }

  try {
    // Verificar si el correo ya existe
    db.get('SELECT id FROM users WHERE correo = ?', [correo], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }

      if (row) {
        return res.status(409).json({ error: 'El correo ya está registrado' });
      }

      // Hash de la contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insertar nuevo usuario
      db.run(
        'INSERT INTO users (nombre, correo, password) VALUES (?, ?, ?)',
        [nombre, correo, hashedPassword],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Error creando usuario' });
          }

          res.status(201).json({
            id: this.lastID,
            nombre,
            correo
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/users/login
router.post('/login', (req, res) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    return res.status(400).json({ error: 'Correo y contraseña son requeridos' });
  }

  db.get('SELECT * FROM users WHERE correo = ?', [correo], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Generar token JWT
    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, correo: user.correo },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      id: user.id,
      nombre: user.nombre,
      correo: user.correo,
      token
    });
  });
});

// GET /api/users/:id (requiere autenticación)
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  if (req.user.id != id) {
    return res.status(403).json({ error: 'No autorizado' });
  }

  db.get('SELECT id, nombre, correo FROM users WHERE id = ?', [id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(user);
  });
});

// GET /api/users (solo para desarrollo/admin)
router.get('/', (req, res) => {
  db.all('SELECT id, nombre, correo FROM users', [], (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }
    res.json(users);
  });
});

module.exports = router;