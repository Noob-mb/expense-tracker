import React, { useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useApp } from '../context/AppContext';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const Analytics = () => {
  const { summary, currentMonth, currentYear, fetchSummary } = useApp();

  useEffect(() => {
    fetchSummary(currentMonth, currentYear);
  }, [currentMonth, currentYear]);

  const breakdown = summary?.category_breakdown || [];
  const trend = summary?.monthly_trend || [];

  const savingsRate = summary?.total_income > 0
    ? ((summary.net_balance / summary.total_income) * 100).toFixed(1)
    : 0;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">Insights into your financial patterns</p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="card">
          <div className="card-header"><h3>Monthly Income vs Expenses</h3></div>
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2A45" />
                <XAxis dataKey="month_label" stroke="#64748B" />
                <YAxis stroke="#64748B" tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={fmt} contentStyle={{ background: '#1E2A45', border: 'none', borderRadius: '8px' }} />
                <Bar dataKey="income" fill="#10B981" radius={[4,4,0,0]} name="Income" />
                <Bar dataKey="expense" fill="#F59E0B" radius={[4,4,0,0]} name="Expenses" />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty-chart">No data available</div>}
        </div>

        <div className="card">
          <div className="card-header"><h3>Expense Distribution</h3></div>
          {breakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={breakdown} dataKey="total" nameKey="name" cx="50%" cy="50%"
                  outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#64748B' }}>
                  {breakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={fmt} contentStyle={{ background: '#1E2A45', border: 'none', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="empty-chart">No expense data this month</div>}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Savings Rate</div>
          <div className="kpi-value" style={{ color: savingsRate >= 20 ? '#10B981' : '#F59E0B' }}>
            {savingsRate}%
          </div>
          <div className="kpi-desc">of income saved this month</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg. Daily Spend</div>
          <div className="kpi-value">{fmt((summary?.total_expense || 0) / 30)}</div>
          <div className="kpi-desc">per day this month</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Top Category</div>
          <div className="kpi-value" style={{ fontSize: '1.2rem' }}>
            {breakdown[0]?.name || '—'}
          </div>
          <div className="kpi-desc">{breakdown[0] ? fmt(breakdown[0].total) : 'No expenses'}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Transactions</div>
          <div className="kpi-value">{summary?.total_transactions || 0}</div>
          <div className="kpi-desc">this month</div>
        </div>
      </div>

      {breakdown.length > 0 && (
        <div className="card">
          <div className="card-header"><h3>Category Breakdown</h3></div>
          <div className="breakdown-list">
            {breakdown.map((item, i) => {
              const pct = ((item.total / (summary?.total_expense || 1)) * 100).toFixed(1);
              return (
                <div key={i} className="breakdown-row">
                  <div className="breakdown-label">
                    <span className="bd-dot" style={{ background: item.color }} />
                    {item.name}
                  </div>
                  <div className="breakdown-bar-wrap">
                    <div className="breakdown-bar" style={{ width: `${pct}%`, background: item.color }} />
                  </div>
                  <div className="breakdown-vals">
                    <span>{fmt(item.total)}</span>
                    <span className="text-muted">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
