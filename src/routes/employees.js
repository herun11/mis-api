const express = require('express');
const router = express.Router();
const { db } = require('../config/database');

// Get all employees
router.get('/', (req, res) => {
  const { active, position } = req.query;
  let query = 'SELECT * FROM employees WHERE 1=1';
  const params = [];

  if (active !== undefined) {
    query += ' AND active = ?';
    params.push(active === 'true' ? 1 : 0);
  }

  if (position) {
    query += ' AND position = ?';
    params.push(position);
  }

  query += ' ORDER BY name';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ employees: rows });
  });
});

// Get single employee
router.get('/:id', (req, res) => {
  db.get('SELECT * FROM employees WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Employee not found' });
      return;
    }
    res.json(row);
  });
});

// Create new employee
router.post('/', (req, res) => {
  const { name, position, email, phone, hire_date, salary } = req.body;

  if (!name || !position) {
    res.status(400).json({ error: 'Name and position are required' });
    return;
  }

  const query = `
    INSERT INTO employees (name, position, email, phone, hire_date, salary)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [name, position, email, phone, hire_date, salary], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: 'Email already exists' });
      } else {
        res.status(500).json({ error: err.message });
      }
      return;
    }
    res.status(201).json({ id: this.lastID, message: 'Employee created successfully' });
  });
});

// Update employee
router.put('/:id', (req, res) => {
  const { name, position, email, phone, hire_date, salary, active } = req.body;
  const updates = [];
  const params = [];

  if (name) {
    updates.push('name = ?');
    params.push(name);
  }
  if (position) {
    updates.push('position = ?');
    params.push(position);
  }
  if (email !== undefined) {
    updates.push('email = ?');
    params.push(email);
  }
  if (phone !== undefined) {
    updates.push('phone = ?');
    params.push(phone);
  }
  if (hire_date) {
    updates.push('hire_date = ?');
    params.push(hire_date);
  }
  if (salary !== undefined) {
    updates.push('salary = ?');
    params.push(salary);
  }
  if (active !== undefined) {
    updates.push('active = ?');
    params.push(active ? 1 : 0);
  }

  if (updates.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }

  params.push(req.params.id);
  const query = `UPDATE employees SET ${updates.join(', ')} WHERE id = ?`;

  db.run(query, params, function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: 'Email already exists' });
      } else {
        res.status(500).json({ error: err.message });
      }
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Employee not found' });
      return;
    }
    res.json({ message: 'Employee updated successfully' });
  });
});

// Delete employee
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM employees WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Employee not found' });
      return;
    }
    res.json({ message: 'Employee deleted successfully' });
  });
});

module.exports = router;
