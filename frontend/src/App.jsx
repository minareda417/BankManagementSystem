import React, { useState } from 'react';
import './App.css';
import Dashboard from './pages/Dashboard';
import CustomerManagement from './pages/CustomerManagement';
import AccountManagement from './pages/AccountManagement';
import TransactionManagement from './pages/TransactionManagement';
import LoanManagement from './pages/LoanManagement';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'customers':
        return <CustomerManagement />;
      case 'accounts':
        return <AccountManagement />;
      case 'transactions':
        return <TransactionManagement />;
      case 'loans':
        return <LoanManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>Bank Management System</h1>
        </div>
        <ul className="nav-menu">
          <li><button className={currentPage === 'dashboard' ? 'active' : ''} onClick={() => setCurrentPage('dashboard')}>Dashboard</button></li>
          <li><button className={currentPage === 'customers' ? 'active' : ''} onClick={() => setCurrentPage('customers')}>Customers</button></li>
          <li><button className={currentPage === 'accounts' ? 'active' : ''} onClick={() => setCurrentPage('accounts')}>Accounts</button></li>
          <li><button className={currentPage === 'transactions' ? 'active' : ''} onClick={() => setCurrentPage('transactions')}>Transactions</button></li>
          <li><button className={currentPage === 'loans' ? 'active' : ''} onClick={() => setCurrentPage('loans')}>Loans</button></li>
        </ul>
      </nav>

      <main className="main-content">
        {renderPage()}
      </main>

      <footer className="footer">
        <p>&copy; 2026 Bank Management System. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
