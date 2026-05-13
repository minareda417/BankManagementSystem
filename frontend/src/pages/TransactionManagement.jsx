import React, { useState, useEffect } from 'react';
import {useApiService} from '../services/apiService';

function TransactionManagement() {
  const apiService = useApiService();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [transferData, setTransferData] = useState({
    sender_id: '',
    receiver_id: '',
    amount: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [transRes, accRes] = await Promise.all([
        apiService.getTransactions(),
        apiService.getAccounts()
      ]);
      setTransactions(transRes.data);
      setAccounts(accRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTransferData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.transferFunds(
        parseInt(transferData.sender_id),
        parseInt(transferData.receiver_id),
        parseFloat(transferData.amount)
      );
      await loadData();
      setShowTransferForm(false);
      setTransferData({
        sender_id: '',
        receiver_id: '',
        amount: ''
      });
      alert('Transfer completed successfully!');
    } catch (error) {
      console.error('Error transferring funds:', error);
      alert('Error: ' + error.message);
    }
  };

  const handleCancel = () => {
    setShowTransferForm(false);
    setTransferData({
      sender_id: '',
      receiver_id: '',
      amount: ''
    });
  };

  const getAccountDetails = (accountId) => {
    return accounts.find(a => a.account_id === accountId);
  };

  if (loading) {
    return <div className="card"><p>Loading transactions...</p></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Transaction Management</h2>
        <button className="btn btn-primary" onClick={() => setShowTransferForm(true)}>
          + Transfer Funds
        </button>
      </div>

      {showTransferForm && (
        <div className="card">
          <h3>Transfer Funds</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>From Account</label>
              <select
                name="sender_id"
                value={transferData.sender_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select sender account</option>
                {accounts.map(account => (
                  <option key={account.account_id} value={account.account_id}>
                    Account {account.account_id} - Balance: ${parseFloat(account.balance).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>To Account</label>
              <select
                name="receiver_id"
                value={transferData.receiver_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select receiver account</option>
                {accounts.map(account => (
                  <option key={account.account_id} value={account.account_id}>
                    Account {account.account_id}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                name="amount"
                value={transferData.amount}
                onChange={handleInputChange}
                step="0.01"
                required
              />
            </div>
            <button type="submit" className="btn btn-success">Transfer</button>
            <button type="button" className="btn btn-danger" onClick={handleCancel} style={{ marginLeft: '0.5rem' }}>
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Recent Transactions ({transactions.length})</h3>
        {transactions.length === 0 ? (
          <p>No transactions found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>From Account</th>
                <th>To Account</th>
                <th>Amount</th>
                <th>Date/Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(transaction => (
                <tr key={transaction.transaction_id}>
                  <td>{transaction.transaction_id}</td>
                  <td>Account {transaction.sender_id}</td>
                  <td>Account {transaction.receiver_id}</td>
                  <td>${parseFloat(transaction.amount).toFixed(2)}</td>
                  <td>{new Date(transaction.transaction_time).toLocaleString()}</td>
                  <td>
                    <span style={{
                      padding: '0.3rem 0.6rem',
                      borderRadius: '3px',
                      backgroundColor: transaction.status === 'accepted' ? '#d4edda' : transaction.status === 'rejected' ? '#f8d7da' : '#fff3cd',
                      color: transaction.status === 'accepted' ? '#155724' : transaction.status === 'rejected' ? '#721c24' : '#856404'
                    }}>
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default TransactionManagement;
