const express = require('express');
const router = express.Router();
const { db } = require('../config/database');

// Get all menu items
router.get('/', (req, res) => {
  const { category, available } = req.query;
  let query = 'SELECT * FROM menu_items WHERE 1=1';
  const params = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  if (available !== undefined) {
    query += ' AND available = ?';
    params.push(available === 'true' ? 1 : 0);
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ items: rows });
  });
});

// Get single menu item
router.get('/:id', (req, res) => {
  db.get('SELECT * FROM menu_items WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Menu item not found' });
      return;
    }
    res.json(row);
  });
});

// Create new menu item
router.post('/', (req, res) => {
  const { name, description, category, price, available } = req.body;

  if (!name || !category || !price) {
    res.status(400).json({ error: 'Name, category, and price are required' });
    return;
  }

  const query = `
    INSERT INTO menu_items (name, description, category, price, available)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(query, [name, description, category, price, available !== undefined ? available : 1], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.status(201).json({ id: this.lastID, message: 'Menu item created successfully' });
  });
});

// Update menu item
router.put('/:id', (req, res) => {
  const { name, description, category, price, available } = req.body;
  const updates = [];
  const params = [];

  if (name) {
    updates.push('name = ?');
    params.push(name);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description);
  }
  if (category) {
    updates.push('category = ?');
    params.push(category);
  }
  if (price !== undefined) {
    updates.push('price = ?');
    params.push(price);
  }
  if (available !== undefined) {
    updates.push('available = ?');
    params.push(available ? 1 : 0);
  }

  if (updates.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }

  params.push(req.params.id);
  const query = `UPDATE menu_items SET ${updates.join(', ')} WHERE id = ?`;

  db.run(query, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Menu item not found' });
      return;
    }
    res.json({ message: 'Menu item updated successfully' });
  });
});

// Delete menu item
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM menu_items WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Menu item not found' });
      return;
    }
    res.json({ message: 'Menu item deleted successfully' });
  });
});

module.exports = router;
