const express = require('express');
const router = express.Router();
const { db } = require('../config/database');

// Get all sales records
router.get('/', (req, res) => {
  const { start_date, end_date, payment_method } = req.query;
  let query = `
    SELECT s.*, o.table_number, o.customer_name
    FROM sales s
    JOIN orders o ON s.order_id = o.id
    WHERE 1=1
  `;
  const params = [];

  if (start_date) {
    query += ' AND DATE(s.sale_date) >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND DATE(s.sale_date) <= ?';
    params.push(end_date);
  }

  if (payment_method) {
    query += ' AND s.payment_method = ?';
    params.push(payment_method);
  }

  query += ' ORDER BY s.sale_date DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ sales: rows });
  });
});

// Get sales summary
router.get('/summary', (req, res) => {
  const { start_date, end_date } = req.query;
  let query = 'SELECT COUNT(*) as total_sales, SUM(amount) as total_revenue FROM sales WHERE 1=1';
  const params = [];

  if (start_date) {
    query += ' AND DATE(sale_date) >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND DATE(sale_date) <= ?';
    params.push(end_date);
  }

  db.get(query, params, (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      total_sales: row.total_sales || 0,
      total_revenue: row.total_revenue || 0,
      average_sale: row.total_sales > 0 ? (row.total_revenue / row.total_sales).toFixed(2) : 0
    });
  });
});

// Get sales by payment method
router.get('/by-payment-method', (req, res) => {
  const { start_date, end_date } = req.query;
  let query = `
    SELECT payment_method, COUNT(*) as count, SUM(amount) as total
    FROM sales
    WHERE 1=1
  `;
  const params = [];

  if (start_date) {
    query += ' AND DATE(sale_date) >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND DATE(sale_date) <= ?';
    params.push(end_date);
  }

  query += ' GROUP BY payment_method';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ breakdown: rows });
  });
});

// Get single sale record
router.get('/:id', (req, res) => {
  const query = `
    SELECT s.*, o.table_number, o.customer_name
    FROM sales s
    JOIN orders o ON s.order_id = o.id
    WHERE s.id = ?
  `;

  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Sale record not found' });
      return;
    }
    res.json(row);
  });
});

// Create new sale record
router.post('/', (req, res) => {
  const { order_id, amount, payment_method } = req.body;

  if (!order_id || !amount) {
    res.status(400).json({ error: 'Order ID and amount are required' });
    return;
  }

  // Check if order exists
  db.get('SELECT id FROM orders WHERE id = ?', [order_id], (err, order) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const query = `
      INSERT INTO sales (order_id, amount, payment_method)
      VALUES (?, ?, ?)
    `;

    db.run(query, [order_id, amount, payment_method], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.status(201).json({ id: this.lastID, message: 'Sale record created successfully' });
    });
  });
});

// Delete sale record
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM sales WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Sale record not found' });
      return;
    }
    res.json({ message: 'Sale record deleted successfully' });
  });
});

module.exports = router;
