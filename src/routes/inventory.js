const express = require('express');
const router = express.Router();
const { db } = require('../config/database');

// Get all inventory items
router.get('/', (req, res) => {
  db.all('SELECT * FROM inventory ORDER BY item_name', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ items: rows });
  });
});

// Get items below reorder level
router.get('/low-stock', (req, res) => {
  const query = 'SELECT * FROM inventory WHERE quantity <= reorder_level';
  db.all(query, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ items: rows });
  });
});

// Get single inventory item
router.get('/:id', (req, res) => {
  db.get('SELECT * FROM inventory WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Inventory item not found' });
      return;
    }
    res.json(row);
  });
});

// Create new inventory item
router.post('/', (req, res) => {
  const { item_name, quantity, unit, reorder_level } = req.body;

  if (!item_name || quantity === undefined || !unit) {
    res.status(400).json({ error: 'Item name, quantity, and unit are required' });
    return;
  }

  const query = `
    INSERT INTO inventory (item_name, quantity, unit, reorder_level)
    VALUES (?, ?, ?, ?)
  `;

  db.run(query, [item_name, quantity, unit, reorder_level || 0], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.status(201).json({ id: this.lastID, message: 'Inventory item created successfully' });
  });
});

// Update inventory item
router.put('/:id', (req, res) => {
  const { item_name, quantity, unit, reorder_level } = req.body;
  const updates = [];
  const params = [];

  if (item_name) {
    updates.push('item_name = ?');
    params.push(item_name);
  }
  if (quantity !== undefined) {
    updates.push('quantity = ?');
    params.push(quantity);
  }
  if (unit) {
    updates.push('unit = ?');
    params.push(unit);
  }
  if (reorder_level !== undefined) {
    updates.push('reorder_level = ?');
    params.push(reorder_level);
  }

  if (updates.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }

  updates.push('last_updated = CURRENT_TIMESTAMP');
  params.push(req.params.id);
  const query = `UPDATE inventory SET ${updates.join(', ')} WHERE id = ?`;

  db.run(query, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Inventory item not found' });
      return;
    }
    res.json({ message: 'Inventory item updated successfully' });
  });
});

// Delete inventory item
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM inventory WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Inventory item not found' });
      return;
    }
    res.json({ message: 'Inventory item deleted successfully' });
  });
});

module.exports = router;
