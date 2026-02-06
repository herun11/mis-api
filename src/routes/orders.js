const express = require('express');
const router = express.Router();
const { db } = require('../config/database');

// Get all orders
router.get('/', (req, res) => {
  const { status } = req.query;
  let query = 'SELECT * FROM orders';
  const params = [];

  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ orders: rows });
  });
});

// Get single order with items
router.get('/:id', (req, res) => {
  db.get('SELECT * FROM orders WHERE id = ?', [req.params.id], (err, order) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    // Get order items
    const query = `
      SELECT oi.*, mi.name as item_name
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
    `;

    db.all(query, [req.params.id], (err, items) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      order.items = items;
      res.json(order);
    });
  });
});

// Create new order
router.post('/', (req, res) => {
  const { table_number, customer_name, items } = req.body;

  if (!items || items.length === 0) {
    res.status(400).json({ error: 'Order must contain at least one item' });
    return;
  }

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    const orderQuery = `
      INSERT INTO orders (table_number, customer_name, status, total_amount)
      VALUES (?, ?, 'pending', 0)
    `;

    db.run(orderQuery, [table_number, customer_name], function(err) {
      if (err) {
        db.run('ROLLBACK');
        res.status(500).json({ error: err.message });
        return;
      }

      const orderId = this.lastID;
      let totalAmount = 0;
      let itemsProcessed = 0;

      items.forEach(item => {
        const itemQuery = `
          INSERT INTO order_items (order_id, menu_item_id, quantity, price)
          VALUES (?, ?, ?, ?)
        `;

        db.run(itemQuery, [orderId, item.menu_item_id, item.quantity, item.price], (err) => {
          if (err) {
            db.run('ROLLBACK');
            res.status(500).json({ error: err.message });
            return;
          }

          totalAmount += item.price * item.quantity;
          itemsProcessed++;

          if (itemsProcessed === items.length) {
            // Update order total
            db.run('UPDATE orders SET total_amount = ? WHERE id = ?', [totalAmount, orderId], (err) => {
              if (err) {
                db.run('ROLLBACK');
                res.status(500).json({ error: err.message });
                return;
              }

              db.run('COMMIT');
              res.status(201).json({ id: orderId, total_amount: totalAmount, message: 'Order created successfully' });
            });
          }
        });
      });
    });
  });
});

// Update order status
router.put('/:id/status', (req, res) => {
  const { status } = req.body;

  if (!status) {
    res.status(400).json({ error: 'Status is required' });
    return;
  }

  const validStatuses = ['pending', 'preparing', 'ready', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }

  let query = 'UPDATE orders SET status = ?';
  const params = [status];

  if (status === 'delivered') {
    query += ', completed_at = CURRENT_TIMESTAMP';
  }

  query += ' WHERE id = ?';
  params.push(req.params.id);

  db.run(query, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json({ message: 'Order status updated successfully' });
  });
});

// Delete order
router.delete('/:id', (req, res) => {
  db.serialize(() => {
    db.run('BEGIN TRANSACTION');
    
    db.run('DELETE FROM order_items WHERE order_id = ?', [req.params.id], (err) => {
      if (err) {
        db.run('ROLLBACK');
        res.status(500).json({ error: err.message });
        return;
      }

      db.run('DELETE FROM orders WHERE id = ?', [req.params.id], function(err) {
        if (err) {
          db.run('ROLLBACK');
          res.status(500).json({ error: err.message });
          return;
        }
        if (this.changes === 0) {
          db.run('ROLLBACK');
          res.status(404).json({ error: 'Order not found' });
          return;
        }
        db.run('COMMIT');
        res.json({ message: 'Order deleted successfully' });
      });
    });
  });
});

module.exports = router;
