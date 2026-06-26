import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { createTransaction, updateTransaction } from '../utils/api';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';

const TransactionModal = ({ transaction, onClose, onSuccess }) => {
  const { categories } = useApp();
  const isEdit = !!transaction?.id;

  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category_id: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (transaction) {
      setForm({
        title: transaction.title || '',
        amount: transaction.amount || '',
        type: transaction.type || 'expense',
        category_id: transaction.category_id || '',
        date: transaction.date ? format(new Date(transaction.date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        notes: transaction.notes || '',
      });
    }
  }, [transaction]);

  const filteredCategories = categories.filter(c => {
    const incomeCategories = ['Salary', 'Freelance', 'Investments', 'Other Income'];
    if (form.type === 'income') return incomeCategories.some(n => c.name.includes(n.split(' ')[0]));
    return !incomeCategories.some(n => c.name.includes(n.split(' ')[0]));
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) return setError('Title and amount are required');
    
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await updateTransaction(transaction.id, form);
      } else {
        await createTransaction(form);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-banner">{error}</div>}

          <div className="type-toggle">
            <button type="button" className={`type-btn ${form.type === 'expense' ? 'active expense' : ''}`}
              onClick={() => setForm(f => ({ ...f, type: 'expense', category_id: '' }))}>
              Expense
            </button>
            <button type="button" className={`type-btn ${form.type === 'income' ? 'active income' : ''}`}
              onClick={() => setForm(f => ({ ...f, type: 'income', category_id: '' }))}>
              Income
            </button>
          </div>

          <div className="form-group">
            <label>Title *</label>
            <input type="text" placeholder="e.g. Grocery shopping" value={form.title} onChange={set('title')} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Amount (₹) *</label>
              <input type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={set('amount')} required />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date} onChange={set('date')} />
            </div>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select value={form.category_id} onChange={set('category_id')}>
              <option value="">Select category</option>
              {filteredCategories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea placeholder="Optional notes..." value={form.notes} onChange={set('notes')} rows={3} />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
