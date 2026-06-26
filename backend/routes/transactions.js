const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET all transactions with filters
router.get('/', async (req, res) => {
  try {
    const { type, category_id, start_date, end_date, limit = 50, offset = 0 } = req.query;
    
    let query = `
      SELECT t.*, c.name as category_name, c.color as category_color, c.icon as category_icon
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (type) { params.push(type); query += ` AND t.type = $${params.length}`; }
    if (category_id) { params.push(category_id); query += ` AND t.category_id = $${params.length}`; }
    if (start_date) { params.push(start_date); query += ` AND t.date >= $${params.length}`; }
    if (end_date) { params.push(end_date); query += ` AND t.date <= $${params.length}`; }

    query += ` ORDER BY t.date DESC, t.created_at DESC`;
    params.push(limit); query += ` LIMIT $${params.length}`;
    params.push(offset); query += ` OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    
    // Get total count
    let countQuery = `SELECT COUNT(*) FROM transactions t WHERE 1=1`;
    const countParams = params.slice(0, -2);
    if (type) countQuery += ` AND t.type = $1`;
    
    res.json({ success: true, data: result.rows, total: result.rowCount });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET summary stats
router.get('/summary', async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentMonth = month || new Date().getMonth() + 1;
    const currentYear = year || new Date().getFullYear();

    const stats = await pool.query(`
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as net_balance,
        COUNT(*) as total_transactions
      FROM transactions
      WHERE EXTRACT(MONTH FROM date) = $1 AND EXTRACT(YEAR FROM date) = $2
    `, [currentMonth, currentYear]);

    const categoryBreakdown = await pool.query(`
      SELECT c.name, c.color, c.icon, SUM(t.amount) as total, COUNT(*) as count
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.type = 'expense'
        AND EXTRACT(MONTH FROM t.date) = $1 
        AND EXTRACT(YEAR FROM t.date) = $2
      GROUP BY c.id, c.name, c.color, c.icon
      ORDER BY total DESC
    `, [currentMonth, currentYear]);

    const monthlyTrend = await pool.query(`
      SELECT 
        TO_CHAR(date, 'Mon') as month_label,
        EXTRACT(MONTH FROM date) as month_num,
        EXTRACT(YEAR FROM date) as year_num,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions
      WHERE date >= NOW() - INTERVAL '6 months'
      GROUP BY month_label, month_num, year_num
      ORDER BY year_num, month_num
    `);

    res.json({
      success: true,
      data: {
        ...stats.rows[0],
        category_breakdown: categoryBreakdown.rows,
        monthly_trend: monthlyTrend.rows
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create transaction
router.post('/', async (req, res) => {
  try {
    const { title, amount, type, category_id, date, notes } = req.body;
    
    if (!title || !amount || !type) {
      return res.status(400).json({ success: false, error: 'title, amount, and type are required' });
    }

    const result = await pool.query(`
      INSERT INTO transactions (title, amount, type, category_id, date, notes)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [title, amount, type, category_id || null, date || new Date(), notes || null]);

    const transaction = await pool.query(`
      SELECT t.*, c.name as category_name, c.color as category_color, c.icon as category_icon
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = $1
    `, [result.rows[0].id]);

    res.status(201).json({ success: true, data: transaction.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT update transaction
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, type, category_id, date, notes } = req.body;

    const result = await pool.query(`
      UPDATE transactions 
      SET title = COALESCE($1, title), amount = COALESCE($2, amount), 
          type = COALESCE($3, type), category_id = COALESCE($4, category_id),
          date = COALESCE($5, date), notes = COALESCE($6, notes)
      WHERE id = $7
      RETURNING *
    `, [title, amount, type, category_id, date, notes, id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }

    const transaction = await pool.query(`
      SELECT t.*, c.name as category_name, c.color as category_color, c.icon as category_icon
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = $1
    `, [id]);

    res.json({ success: true, data: transaction.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE transaction
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM transactions WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }
    res.json({ success: true, message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
