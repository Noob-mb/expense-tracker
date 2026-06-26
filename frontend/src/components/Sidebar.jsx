import React from 'react';
import { LayoutDashboard, ArrowLeftRight, PieChart, Target, Settings, TrendingUp } from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'analytics', label: 'Analytics', icon: PieChart },
  { id: 'budgets', label: 'Budgets', icon: Target },
];

const Sidebar = ({ activePage, setActivePage }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <TrendingUp size={20} />
        </div>
        <div>
          <div className="brand-name">Fintrak</div>
          <div className="brand-sub">Expense Tracker</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${activePage === id ? 'active' : ''}`}
            onClick={() => setActivePage(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item" onClick={() => setActivePage('settings')}>
          <Settings size={18} />
          <span>Settings</span>
        </button>
        <div className="version-badge">v1.0.0</div>
      </div>
    </aside>
  );
};

export default Sidebar;
