const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET budgets for a month
router.get('/', async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = month || new Date().getMonth() + 1;
    const y = year || new Date().getFullYear();

    const result = await pool.query(`
      SELECT b.*, c.name as category_name, c.color as category_color, c.icon as category_icon,
        COALESCE(t.spent, 0) as spent
      FROM budgets b
      JOIN categories c ON b.category_id = c.id
      LEFT JOIN (
        SELECT category_id, SUM(amount) as spent
        FROM transactions
        WHERE type = 'expense' 
          AND EXTRACT(MONTH FROM date) = $1 
          AND EXTRACT(YEAR FROM date) = $2
        GROUP BY category_id
      ) t ON b.category_id = t.category_id
      WHERE b.month = $1 AND b.year = $2
      ORDER BY c.name
    `, [m, y]);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create/update budget
router.post('/', async (req, res) => {
  try {
    const { category_id, amount, month, year } = req.body;
    const m = month || new Date().getMonth() + 1;
    const y = year || new Date().getFullYear();

    const result = await pool.query(`
      INSERT INTO budgets (category_id, amount, month, year)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (category_id, month, year) 
      DO UPDATE SET amount = $2
      RETURNING *
    `, [category_id, amount, m, y]);

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE budget
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM budgets WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, error: 'Budget not found' });
    }
    res.json({ success: true, message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
