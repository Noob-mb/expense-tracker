import React, { useEffect, useState } from 'react';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createBudget, deleteBudget } from '../utils/api';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const Budgets = () => {
  const { budgets, categories, currentMonth, currentYear, fetchBudgets, fetchCategories } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category_id: '', amount: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchBudgets(currentMonth, currentYear);
    fetchCategories();
  }, [currentMonth, currentYear]);

  const budgetedIds = budgets.map(b => b.category_id);
  const availableCategories = categories.filter(c => !budgetedIds.includes(c.id));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.category_id || !form.amount) return;
    setSaving(true);
    try {
      await createBudget({ ...form, month: currentMonth, year: currentYear });
      setForm({ category_id: '', amount: '' });
      setShowForm(false);
      fetchBudgets(currentMonth, currentYear);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this budget?')) return;
    await deleteBudget(id);
    fetchBudgets(currentMonth, currentYear);
  };

  const totalBudgeted = budgets.reduce((s, b) => s + parseFloat(b.amount), 0);
  const totalSpent = budgets.reduce((s, b) => s + parseFloat(b.spent || 0), 0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-sub">Set and track monthly spending limits</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
          <Plus size={16} /> Set Budget
        </button>
      </div>

      {showForm && (
        <div className="card budget-form">
          <h3>New Budget</h3>
          <form onSubmit={handleSave} className="form-inline">
            <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))} required>
              <option value="">Choose category</option>
              {availableCategories.filter(c => !['Salary','Freelance','Investments','Other Income'].some(n => c.name.includes(n.split(' ')[0]))).map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input type="number" placeholder="Budget amount (₹)" value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} min="1" required />
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Budget'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
          </form>
        </div>
      )}

      {budgets.length > 0 && (
        <div className="budget-overview">
          <div className="budget-summary-card">
            <div>Total Budgeted: <strong>{fmt(totalBudgeted)}</strong></div>
            <div>Total Spent: <strong style={{ color: totalSpent > totalBudgeted ? '#EF4444' : '#10B981' }}>{fmt(totalSpent)}</strong></div>
            <div>Remaining: <strong>{fmt(totalBudgeted - totalSpent)}</strong></div>
          </div>
        </div>
      )}

      <div className="budget-grid">
        {budgets.length === 0 && (
          <div className="card empty-state">
            <AlertCircle size={32} style={{ color: '#64748B', marginBottom: 8 }} />
            <p>No budgets set for this month. Click "Set Budget" to get started.</p>
          </div>
        )}
        {budgets.map(b => {
          const spent = parseFloat(b.spent || 0);
          const budget = parseFloat(b.amount);
          const pct = Math.min((spent / budget) * 100, 100);
          const over = spent > budget;

          return (
            <div key={b.id} className="budget-card">
              <div className="budget-card-header">
                <div className="budget-cat">
                  <span className="bd-dot lg" style={{ background: b.category_color }} />
                  <span className="budget-cat-name">{b.category_name}</span>
                </div>
                <button className="icon-btn sm danger" onClick={() => handleDelete(b.id)}>
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="budget-amounts">
                <span className={`budget-spent ${over ? 'over' : ''}`}>{fmt(spent)}</span>
                <span className="budget-limit">of {fmt(budget)}</span>
              </div>

              <div className="budget-bar-wrap">
                <div className="budget-bar" style={{
                  width: `${pct}%`,
                  background: over ? '#EF4444' : pct > 75 ? '#F59E0B' : b.category_color,
                }} />
              </div>

              <div className="budget-footer">
                <span className={over ? 'text-danger' : 'text-muted'}>
                  {over ? `${fmt(spent - budget)} over budget` : `${fmt(budget - spent)} remaining`}
                </span>
                <span className="text-muted">{pct.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Budgets;
