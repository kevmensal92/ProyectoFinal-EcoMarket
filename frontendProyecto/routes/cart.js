const express = require('express');
const { db } = require('../db');

const router = express.Router();

// Middleware para verificar token (simplificado, usar el mismo de users.js)
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  // Para simplificar, asumimos que el token es válido y contiene userId
  // En producción, verificar JWT
  req.userId = req.body.userId || req.params.userId;
  next();
}

// POST /api/cart/add
router.post('/add', authenticateToken, (req, res) => {
  const { userId, productId, cantidad, nombreProducto, precioUnitario } = req.body;

  if (!userId || !productId || !cantidad) {
    return res.status(400).json({ error: 'userId, productId y cantidad son requeridos' });
  }

  // Verificar si el producto ya está en el carrito
  db.get(
    'SELECT id, cantidad FROM cart_items WHERE userId = ? AND productId = ?',
    [userId, productId],
    (err, existingItem) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }

      if (existingItem) {
        // Actualizar cantidad
        const newCantidad = existingItem.cantidad + cantidad;
        db.run(
          'UPDATE cart_items SET cantidad = ? WHERE id = ?',
          [newCantidad, existingItem.id],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Error actualizando carrito' });
            }
            res.json({ message: 'Producto actualizado en el carrito' });
          }
        );
      } else {
        // Agregar nuevo item
        db.run(
          'INSERT INTO cart_items (userId, productId, cantidad, nombreProducto, precioUnitario) VALUES (?, ?, ?, ?, ?)',
          [userId, productId, cantidad, nombreProducto, precioUnitario],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Error agregando al carrito' });
            }
            res.status(201).json({ message: 'Producto agregado al carrito' });
          }
        );
      }
    }
  );
});

// GET /api/cart/:userId
router.get('/:userId', authenticateToken, (req, res) => {
  const { userId } = req.params;

  db.all(
    'SELECT productId, cantidad, nombreProducto, precioUnitario FROM cart_items WHERE userId = ?',
    [userId],
    (err, items) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      res.json(items);
    }
  );
});

// PUT /api/cart/:userId/item/:productId
router.put('/:userId/item/:productId', authenticateToken, (req, res) => {
  const { userId, productId } = req.params;
  const { cantidad } = req.body;

  if (!cantidad || cantidad < 1) {
    return res.status(400).json({ error: 'Cantidad debe ser mayor a 0' });
  }

  db.run(
    'UPDATE cart_items SET cantidad = ? WHERE userId = ? AND productId = ?',
    [cantidad, userId, productId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error actualizando cantidad' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Producto no encontrado en el carrito' });
      }
      res.json({ message: 'Cantidad actualizada' });
    }
  );
});

// DELETE /api/cart/:userId/item/:productId
router.delete('/:userId/item/:productId', authenticateToken, (req, res) => {
  const { userId, productId } = req.params;

  db.run(
    'DELETE FROM cart_items WHERE userId = ? AND productId = ?',
    [userId, productId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error eliminando producto' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Producto no encontrado en el carrito' });
      }
      res.json({ message: 'Producto eliminado del carrito' });
    }
  );
});

module.exports = router;