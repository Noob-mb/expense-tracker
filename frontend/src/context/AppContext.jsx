import React, { createContext, useContext, useState, useCallback } from 'react';
import { getTransactions, getSummary, getCategories, getBudgets } from '../utils/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState({});
  const [error, setError] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const setLoadingKey = (key, val) => setLoading(prev => ({ ...prev, [key]: val }));

  const fetchTransactions = useCallback(async (params = {}) => {
    setLoadingKey('transactions', true);
    try {
      const res = await getTransactions(params);
      setTransactions(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingKey('transactions', false);
    }
  }, []);

  const fetchSummary = useCallback(async (month, year) => {
    setLoadingKey('summary', true);
    try {
      const res = await getSummary({ month, year });
      setSummary(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingKey('summary', false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    setLoadingKey('categories', true);
    try {
      const res = await getCategories();
      setCategories(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingKey('categories', false);
    }
  }, []);

  const fetchBudgets = useCallback(async (month, year) => {
    setLoadingKey('budgets', true);
    try {
      const res = await getBudgets({ month, year });
      setBudgets(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingKey('budgets', false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetchTransactions({ limit: 100 }),
      fetchSummary(currentMonth, currentYear),
      fetchCategories(),
      fetchBudgets(currentMonth, currentYear),
    ]);
  }, [fetchTransactions, fetchSummary, fetchCategories, fetchBudgets, currentMonth, currentYear]);

  return (
    <AppContext.Provider value={{
      transactions, setTransactions,
      summary, setSummary,
      categories, setCategories,
      budgets, setBudgets,
      loading, error, setError,
      currentMonth, setCurrentMonth,
      currentYear, setCurrentYear,
      fetchTransactions, fetchSummary, fetchCategories, fetchBudgets, refreshAll,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
