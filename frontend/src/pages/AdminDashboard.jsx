import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalAccounts: 0,
    totalTransactions: 0,
    totalLoans: 0,
    totalAccountBalance: 0,
    pendingTransactions: 0,
    activeLoans: 0,
    defaultedLoans: 0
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
        const pendingTrans = transactions.data.filter(t => t.status === 'pending').length;
        const activeLns = loans.data.filter(l => l.Status === 'Active').length;
        const defaultedLns = loans.data.filter(l => l.Status === 'Defaulted').length;

        setStats({
          totalCustomers: customers.data.length,
          totalAccounts: accounts.data.length,
          totalTransactions: transactions.data.length,
          totalLoans: loans.data.length,
          totalAccountBalance: totalBalance,
          pendingTransactions: pendingTrans,
          activeLoans: activeLns,
          defaultedLoans: defaultedLns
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
    return <div className="card"><p>Loading admin dashboard...</p></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Admin Dashboard</h2>
        <p>Welcome to the Bank Management System Admin Panel. Use the navigation menu to manage customers, accounts, transactions, and loan approvals.</p>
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
          <p>Total Deposits</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalTransactions}</h3>
          <p>Total Transactions</p>
        </div>
      </div>

      <div className="grid">
        <div className="stat-card alert-info" style={{ borderLeft: '4px solid #0c5460' }}>
          <h3 style={{ color: '#0c5460' }}>{stats.pendingTransactions}</h3>
          <p>⚠️ Pending Transactions</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #27ae60' }}>
          <h3 style={{ color: '#27ae60' }}>{stats.activeLoans}</h3>
          <p>✓ Active Loans</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #e74c3c' }}>
          <h3 style={{ color: '#e74c3c' }}>{stats.defaultedLoans}</h3>
          <p>⚠️ Defaulted Loans</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalLoans}</h3>
          <p>Total Loans Issued</p>
        </div>
      </div>

      <div className="card">
        <h2>System Status & Quick Actions</h2>
        <table>
          <tbody>
            <tr>
              <td><strong>Database Mode:</strong></td>
              <td><span style={{ color: 'blue', fontWeight: 'bold' }}>✓ Mock Data (Testing)</span></td>
              <td style={{ textAlign: 'right' }}>Last Updated: {new Date().toLocaleString()}</td>
            </tr>
            <tr>
              <td><strong>System Status:</strong></td>
              <td><span style={{ color: 'green', fontWeight: 'bold' }}>✓ All Systems Operational</span></td>
              <td style={{ textAlign: 'right' }}>Admin: Connected</td>
            </tr>
            <tr>
              <td><strong>Quick Navigation:</strong></td>
              <td colSpan="2">Use the menu above to access customer management, account monitoring, transaction approval, and loan management features.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Admin Features</h2>
        <ul style={{ lineHeight: '1.8' }}>
          <li>✓ <strong>Customer Management:</strong> Create, edit, and view customer profiles</li>
          <li>✓ <strong>Account Management:</strong> Monitor all accounts and balances</li>
          <li>✓ <strong>Transaction Monitoring:</strong> View and approve pending transactions</li>
          <li>✓ <strong>Loan Approval System:</strong> Process loan applications and track payments</li>
          <li>✓ <strong>Real-time Data:</strong> All changes persist across sessions via localStorage</li>
        </ul>
      </div>
    </div>
  );
}

export default AdminDashboard;
