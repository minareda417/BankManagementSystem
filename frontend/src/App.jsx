import React, { useState, useEffect } from 'react';
import './App.css';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import CustomerManagement from './pages/CustomerManagement';
import AccountManagement from './pages/AccountManagement';
import TransactionMonitoring from './pages/TransactionMonitoring';
import LoanApprovalSystem from './pages/LoanApprovalSystem';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [adminUser, setAdminUser] = useState(null);
  const [sessionTimeout, setSessionTimeout] = useState(null);

  // Initialize session from localStorage on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('adminSession');
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession);
        setAdminUser(session);
        resetSessionTimeout();
      } catch (error) {
        console.error('Failed to load session:', error);
        localStorage.removeItem('adminSession');
      }
    }
  }, []);

  // Session timeout handler (30 minutes)
  useEffect(() => {
    if (adminUser && sessionTimeout) {
      return () => clearTimeout(sessionTimeout);
    }
  }, [sessionTimeout, adminUser]);

  const resetSessionTimeout = () => {
    if (sessionTimeout) {
      clearTimeout(sessionTimeout);
    }
    const newTimeout = setTimeout(() => {
      handleLogout('Session expired due to inactivity');
    }, 30 * 60 * 1000); // 30 minutes
    setSessionTimeout(newTimeout);
  };

  const handleLoginSuccess = (user) => {
    setAdminUser(user);
    localStorage.setItem('adminSession', JSON.stringify(user));
    resetSessionTimeout();
  };

  const handleLogout = (reason = 'Admin logged out') => {
    setAdminUser(null);
    setCurrentPage('dashboard');
    localStorage.removeItem('adminSession');
    if (sessionTimeout) {
      clearTimeout(sessionTimeout);
    }
    alert(reason);
  };

  // If not logged in, show login page
  if (!adminUser) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'customers':
        return <CustomerManagement />;
      case 'accounts':
        return <AccountManagement />;
      case 'transactions':
        return <TransactionMonitoring />;
      case 'loans':
        return <LoanApprovalSystem />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>🏦 Bank Admin Panel</h1>
          <p className="admin-info">
            Logged in as: <strong>{adminUser.name}</strong> ({adminUser.username})
          </p>
        </div>
        <ul className="nav-menu">
          <li><button className={currentPage === 'dashboard' ? 'active' : ''} onClick={() => setCurrentPage('dashboard')}>📊 Dashboard</button></li>
          <li><button className={currentPage === 'customers' ? 'active' : ''} onClick={() => setCurrentPage('customers')}>👥 Customers</button></li>
          <li><button className={currentPage === 'accounts' ? 'active' : ''} onClick={() => setCurrentPage('accounts')}>💳 Accounts</button></li>
          <li><button className={currentPage === 'transactions' ? 'active' : ''} onClick={() => setCurrentPage('transactions')}>💸 Transactions</button></li>
          <li><button className={currentPage === 'loans' ? 'active' : ''} onClick={() => setCurrentPage('loans')}>📋 Loan Approvals</button></li>
          <li>
            <button
              className="btn-logout"
              onClick={() => handleLogout('Admin logged out')}
              title="Logout (or auto-logout after 30 mins inactivity)"
            >
              🚪 Logout
            </button>
          </li>
        </ul>
      </nav>

      <main className="main-content">
        {renderPage()}
      </main>

      <footer className="footer">
        <p>&copy; 2026 Bank Management System - Admin Panel. All rights reserved. | Session: 30 min timeout</p>
      </footer>
    </div>
  );
}

export default App;
