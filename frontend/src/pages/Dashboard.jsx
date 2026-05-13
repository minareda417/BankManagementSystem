import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';

function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalAccounts: 0,
    totalTransactions: 0,
    totalLoans: 0,
    totalAccountBalance: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [customers, accounts, transactions, loans] = await Promise.all([
          apiService.getCustomers(),
          apiService.getAccounts(),
          apiService.getTransactions(),
          apiService.getLoans()
        ]);

        const totalBalance = accounts.data.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);

        setStats({
          totalCustomers: customers.data.length,
          totalAccounts: accounts.data.length,
          totalTransactions: transactions.data.length,
          totalLoans: loans.data.length,
          totalAccountBalance: totalBalance
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return <div className="card"><p>Loading dashboard...</p></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Bank Management System Dashboard</h2>
        <p>Welcome to the Bank Management System. Use the navigation menu to manage customers, accounts, transactions, and loans.</p>
      </div>

      <div className="grid">
        <div className="stat-card">
          <h3>{stats.totalCustomers}</h3>
          <p>Total Customers</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalAccounts}</h3>
          <p>Total Accounts</p>
        </div>
        <div className="stat-card">
          <h3>${stats.totalAccountBalance.toFixed(2)}</h3>
          <p>Total Account Balance</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalTransactions}</h3>
          <p>Total Transactions</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalLoans}</h3>
          <p>Active Loans</p>
        </div>
      </div>

      <div className="card">
        <h2>Quick Stats</h2>
        <p><strong>System Status:</strong> <span style={{ color: 'green' }}>✓ All systems operational</span></p>
        <p><strong>Database Mode:</strong> <span style={{ color: 'blue' }}>Mock Data (Testing)</span></p>
        <p><strong>Last Updated:</strong> {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
}

export default Dashboard;
