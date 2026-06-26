import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, ArrowRight, Plus } from 'lucide-react';
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useApp } from '../context/AppContext';
import { deleteTransaction } from '../utils/api';
import { format, parseISO } from 'date-fns';
import TransactionModal from '../components/TransactionModal';
import ExportButton from '../components/ExportButton';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="stat-card" style={{ '--accent': color }}>
    <div className="stat-icon" style={{ background: `${color}22` }}>
      <Icon size={22} style={{ color }} />
    </div>
    <div className="stat-info">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  </div>
);

const RADIAN = Math.PI / 180;
const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11}>{`${(percent * 100).toFixed(0)}%`}</text>;
};

const Dashboard = ({ setActivePage }) => {
  const { summary, transactions, currentMonth, currentYear, fetchSummary, fetchTransactions, refreshAll } = useApp();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchSummary(currentMonth, currentYear);
    fetchTransactions({ limit: 8 });
  }, [currentMonth, currentYear]);

  const balance = parseFloat(summary?.net_balance || 0);
  const income = parseFloat(summary?.total_income || 0);
  const expense = parseFloat(summary?.total_expense || 0);
  const breakdown = summary?.category_breakdown || [];
  const trend = summary?.monthly_trend || [];

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
    refreshAll();
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">{format(new Date(currentYear, currentMonth - 1), 'MMMM yyyy')} overview</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <ExportButton transactions={transactions} />
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Transaction
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Net Balance" value={fmt(balance)} icon={Wallet} color={balance >= 0 ? '#10B981' : '#EF4444'}
          sub={balance >= 0 ? 'You\'re in the green' : 'Over budget'} />
        <StatCard label="Total Income" value={fmt(income)} icon={TrendingUp} color="#10B981"
          sub={`${summary?.total_transactions || 0} transactions`} />
        <StatCard label="Total Expenses" value={fmt(expense)} icon={TrendingDown} color="#F59E0B" />
      </div>

      <div className="charts-grid">
        {/* Donut Chart */}
        <div className="card">
          <div className="card-header">
            <h3>Spending by Category</h3>
          </div>
          {breakdown.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={breakdown} dataKey="total" nameKey="name" cx="50%" cy="50%"
                    innerRadius={55} outerRadius={90} labelLine={false} label={renderLabel}>
                    {breakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="legend">
                {breakdown.slice(0, 5).map((item, i) => (
                  <div key={i} className="legend-item">
                    <span className="legend-dot" style={{ background: item.color }} />
                    <span className="legend-name">{item.name}</span>
                    <span className="legend-val">{fmt(item.total)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-chart">No expense data this month</div>
          )}
        </div>

        {/* Area Chart */}
        <div className="card">
          <div className="card-header">
            <h3>6-Month Trend</h3>
          </div>
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2A45" />
                <XAxis dataKey="month_label" stroke="#64748B" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748B" tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: '#1E2A45', border: 'none', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="income" stroke="#10B981" fill="url(#incomeGrad)" strokeWidth={2} name="Income" />
                <Area type="monotone" dataKey="expense" stroke="#F59E0B" fill="url(#expenseGrad)" strokeWidth={2} name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">Not enough data for trend</div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <h3>Recent Transactions</h3>
          <button className="btn-link" onClick={() => setActivePage('transactions')}>
            View all <ArrowRight size={14} />
          </button>
        </div>
        <div className="transactions-list">
          {transactions.length === 0 && <div className="empty-state">No transactions yet. Add your first one!</div>}
          {transactions.map(t => (
            <div key={t.id} className="transaction-row">
              <div className="tx-dot" style={{ background: t.category_color || '#64748B' }} />
              <div className="tx-info">
                <div className="tx-title">{t.title}</div>
                <div className="tx-meta">
                  {t.category_name && <span className="tx-cat" style={{ color: t.category_color }}>{t.category_name}</span>}
                  <span>{format(parseISO(t.date), 'MMM d, yyyy')}</span>
                </div>
              </div>
              <div className={`tx-amount ${t.type}`}>
                {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <TransactionModal onClose={() => setShowModal(false)} onSuccess={refreshAll} />
      )}
    </div>
  );
};

export default Dashboard;
