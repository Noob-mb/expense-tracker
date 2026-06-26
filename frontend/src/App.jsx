import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Budgets from './pages/Budgets';
import './App.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const AppContent = () => {
  const [activePage, setActivePage] = useState('dashboard');
  const { currentMonth, currentYear, setCurrentMonth, setCurrentYear, refreshAll, error, setError } = useApp();

  useEffect(() => { refreshAll(); }, [currentMonth, currentYear]);

  const pages = { dashboard: Dashboard, transactions: Transactions, analytics: Analytics, budgets: Budgets };
  const Page = pages[activePage] || Dashboard;

  const prevMonth = () => {
    if (currentMonth === 1) { setCurrentMonth(12); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
  };
  const nextMonth = () => {
    const now = new Date();
    if (currentYear === now.getFullYear() && currentMonth === now.getMonth() + 1) return;
    if (currentMonth === 12) { setCurrentMonth(1); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="main-content">
        <header className="topbar">
          <div className="month-nav">
            <button className="icon-btn" onClick={prevMonth}>‹</button>
            <span className="month-label">{MONTHS[currentMonth - 1]} {currentYear}</span>
            <button className="icon-btn" onClick={nextMonth}>›</button>
          </div>
          <div className="topbar-right">
            <div className="user-avatar">F</div>
          </div>
        </header>

        {error && (
          <div className="global-error">
            ⚠️ {error}
            <button onClick={() => setError(null)}>✕</button>
          </div>
        )}

        <div className="content-area">
          <Page setActivePage={setActivePage} />
        </div>
      </div>
    </div>
  );
};

const App = () => (
  <AppProvider>
    <AppContent />
  </AppProvider>
);

export default App;
