const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 2203,
  database: process.env.DB_NAME || 'expense_tracker',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'root',
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL UNIQUE,
        color VARCHAR(7) NOT NULL DEFAULT '#10B981',
        icon VARCHAR(50) DEFAULT 'tag',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        amount DECIMAL(12, 2) NOT NULL,
        type VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
        category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS budgets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
        amount DECIMAL(12, 2) NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(category_id, month, year)
      );
    `);

    // Seed default categories
    await client.query(`
      INSERT INTO categories (name, color, icon) VALUES
        ('Food & Dining', '#F59E0B', 'utensils'),
        ('Transportation', '#3B82F6', 'car'),
        ('Shopping', '#8B5CF6', 'shopping-bag'),
        ('Entertainment', '#EC4899', 'film'),
        ('Health & Medical', '#10B981', 'heart'),
        ('Housing & Utilities', '#6366F1', 'home'),
        ('Education', '#14B8A6', 'book'),
        ('Salary', '#22C55E', 'briefcase'),
        ('Freelance', '#F97316', 'laptop'),
        ('Investments', '#EAB308', 'trending-up'),
        ('Other Income', '#64748B', 'plus-circle'),
        ('Miscellaneous', '#94A3B8', 'more-horizontal')
      ON CONFLICT (name) DO NOTHING;
    `);

    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Database initialization error:', err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
