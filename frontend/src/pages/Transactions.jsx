import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { deleteTransaction } from '../utils/api';
import { format, parseISO } from 'date-fns';
import TransactionModal from '../components/TransactionModal';
import ExportButton from '../components/ExportButton';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const Transactions = () => {
  const { transactions, categories, fetchTransactions, refreshAll } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editTx, setEditTx] = useState(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('');

  useEffect(() => {
    fetchTransactions({ limit: 200 });
  }, []);

  const filtered = transactions.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || t.type === typeFilter;
    const matchCat = !catFilter || t.category_id === catFilter;
    return matchSearch && matchType && matchCat;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
    refreshAll();
  };

  const handleEdit = (tx) => { setEditTx(tx); setShowModal(true); };
  const handleAdd = () => { setEditTx(null); setShowModal(true); };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-sub">{filtered.length} transactions</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <ExportButton transactions={filtered} />
          <button className="btn btn-primary" onClick={handleAdd}>
            <Plus size={16} /> Add Transaction
          </button>
        </div>
      </div>

      <div className="card">
        <div className="filters-bar">
          <div className="search-box">
            <Search size={16} />
            <input placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
            </select>
            <select value={catFilter} onChange={e => setCatFilter(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="empty-row">No transactions found</td></tr>
              )}
              {filtered.map(t => (
                <tr key={t.id}>
                  <td>
                    <div className="tx-title-cell">
                      <span className="tx-dot-sm" style={{ background: t.category_color || '#64748B' }} />
                      <div>
                        <div className="fw-med">{t.title}</div>
                        {t.notes && <div className="tx-note">{t.notes}</div>}
                      </div>
                    </div>
                  </td>
                  <td>
                    {t.category_name
                      ? <span className="cat-chip" style={{ '--c': t.category_color }}>{t.category_name}</span>
                      : <span className="text-muted">—</span>}
                  </td>
                  <td className="text-muted">{format(parseISO(t.date), 'MMM d, yyyy')}</td>
                  <td><span className={`type-chip ${t.type}`}>{t.type}</span></td>
                  <td className={`amount ${t.type}`}>
                    {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-btn sm" onClick={() => handleEdit(t)}><Pencil size={14} /></button>
                      <button className="icon-btn sm danger" onClick={() => handleDelete(t.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <TransactionModal
          transaction={editTx}
          onClose={() => { setShowModal(false); setEditTx(null); }}
          onSuccess={refreshAll}
        />
      )}
    </div>
  );
};

export default Transactions;
