import React, { useState, useEffect } from 'react';
import {useApiService} from '../services/apiService';

function TransactionMonitoring() {
  const apiService = useApiService();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [transferData, setTransferData] = useState({
    senderAccountId: '',
    receiverAccountId: '',
    amount: ''
  });
  const [validationError, setValidationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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

  const getAccountInfo = (accountId) => {
    return accounts.find(a => a.account_id === accountId);
  };

  const getAccountBalance = (accountId) => {
    const account = getAccountInfo(accountId);
    return account ? parseFloat(account.balance) : 0;
  };

  const getAccountDisplay = (accountId) => {
    const account = getAccountInfo(accountId);
    if (!account) return 'Unknown Account';
    return `Account ${account.account_id} - $${parseFloat(account.balance).toFixed(2)}`;
  };

  const validateFunds = (senderAccountId, amount) => {
    const senderBalance = getAccountBalance(senderAccountId);
    return senderBalance >= parseFloat(amount);
  };

  const handleTransferInputChange = (e) => {
    const { name, value } = e.target;
    setTransferData(prev => ({
      ...prev,
      [name]: value
    }));
    setValidationError('');
  };

  const handleInitiateTransfer = async (e) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMessage('');

    if (!transferData.senderAccountId || !transferData.receiverAccountId || !transferData.amount) {
      setValidationError('All fields are required');
      return;
    }

    if (transferData.senderAccountId === transferData.receiverAccountId) {
      setValidationError('Sender and receiver accounts must be different');
      return;
    }

    const amount = parseFloat(transferData.amount);
    if (isNaN(amount) || amount <= 0) {
      setValidationError('Amount must be a valid positive number');
      return;
    }

    try {
      const result = await apiService.transferFunds(
        parseInt(transferData.senderAccountId),
        parseInt(transferData.receiverAccountId),
        amount
      );

      setSuccessMessage(`Transfer initiated with ID #${result.data.transaction_id}. Status: PENDING - Awaiting admin approval`);
      setTransferData({ senderAccountId: '', receiverAccountId: '', amount: '' });
      setShowTransferForm(false);
      await loadData();
    } catch (error) {
      setValidationError(error.message || 'Error initiating transfer');
    }
  };

  const handleApproveTransaction = async (transactionId) => {
    try {
      await apiService.approveTransaction(transactionId);
      setSuccessMessage(`Transaction #${transactionId} approved successfully`);
      await loadData();
    } catch (error) {
      setValidationError(error.message || 'Error approving transaction');
    }
  };

  const handleRejectTransaction = async (transactionId, reason = 'Admin rejected') => {
    try {
      await apiService.rejectTransaction(transactionId, reason);
      setSuccessMessage(`Transaction #${transactionId} rejected`);
      await loadData();
    } catch (error) {
      setValidationError(error.message || 'Error rejecting transaction');
    }
  };

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'accepted':
        return { bg: '#d4edda', color: '#155724' };
      case 'rejected':
        return { bg: '#f8d7da', color: '#721c24' };
      case 'pending':
        return { bg: '#fff3cd', color: '#856404' };
      default:
        return { bg: '#e2e3e5', color: '#383d41' };
    }
  };

  if (loading) {
    return <div className="card"><p>Loading transactions...</p></div>;
  }

  const stats = {
    total: transactions.length,
    accepted: transactions.filter(t => t.status === 'accepted').length,
    rejected: transactions.filter(t => t.status === 'rejected').length,
    pending: transactions.filter(t => t.status === 'pending').length
  };

  return (
    <div>
      {validationError && (
        <div className="card" style={{ backgroundColor: '#f8d7da', borderLeft: '4px solid #e74c3c', color: '#721c24' }}>
          <strong>Error:</strong> {validationError}
        </div>
      )}

      {successMessage && (
        <div className="card" style={{ backgroundColor: '#d4edda', borderLeft: '4px solid #27ae60', color: '#155724' }}>
          <strong>Success:</strong> {successMessage}
        </div>
      )}

      <div className="card">
        <h2>💸 Transaction Monitoring & Approval</h2>
        <p>Admin view for initiating transfers, validating funds, and approving/rejecting transactions.</p>
        <button
          className="btn btn-primary"
          onClick={() => setShowTransferForm(!showTransferForm)}
          style={{ marginTop: '1rem' }}
        >
          {showTransferForm ? '✕ Cancel Transfer' : '+ Initiate New Transfer'}
        </button>
      </div>

      {showTransferForm && (
        <div className="card" style={{ backgroundColor: '#f9f9f9', borderLeft: '4px solid #667eea' }}>
          <h3>Step 1: Initiate Transfer (Validates Funds)</h3>
          <form onSubmit={handleInitiateTransfer}>
            <div className="form-group">
              <label>Sender Account (Validates Balance)</label>
              <select
                name="senderAccountId"
                value={transferData.senderAccountId}
                onChange={handleTransferInputChange}
                required
              >
                <option value="">-- Select Sender Account --</option>
                {accounts.map(account => (
                  <option key={account.account_id} value={account.account_id}>
                    Account {account.account_id} - ${parseFloat(account.balance).toFixed(2)}
                  </option>
                ))}
              </select>
              <small style={{ color: '#999' }}>
                {transferData.senderAccountId && `Balance: $${getAccountBalance(parseInt(transferData.senderAccountId)).toFixed(2)}`}
              </small>
            </div>

            <div className="form-group">
              <label>Receiver Account</label>
              <select
                name="receiverAccountId"
                value={transferData.receiverAccountId}
                onChange={handleTransferInputChange}
                required
              >
                <option value="">-- Select Receiver Account --</option>
                {accounts.map(account => (
                  <option key={account.account_id} value={account.account_id}>
                    Account {account.account_id} - ${parseFloat(account.balance).toFixed(2)}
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
                onChange={handleTransferInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
              {transferData.senderAccountId && transferData.amount && (
                <small style={{
                  color: validateFunds(parseInt(transferData.senderAccountId), transferData.amount) ? '#27ae60' : '#e74c3c',
                  fontWeight: 'bold'
                }}>
                  {validateFunds(parseInt(transferData.senderAccountId), transferData.amount)
                    ? '✓ Sufficient funds available'
                    : '✗ Insufficient balance - transfer will be rejected'}
                </small>
              )}
            </div>

            <button type="submit" className="btn btn-success">
              Initiate Transfer (Create Pending)
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setShowTransferForm(false)}
              style={{ marginLeft: '0.5rem' }}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="grid">
        <div className="stat-card">
          <h3>{stats.total}</h3>
          <p>Total Transactions</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #27ae60' }}>
          <h3 style={{ color: '#27ae60' }}>{stats.accepted}</h3>
          <p>✓ Accepted</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #e74c3c' }}>
          <h3 style={{ color: '#e74c3c' }}>{stats.rejected}</h3>
          <p>✗ Rejected</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f39c12' }}>
          <h3 style={{ color: '#f39c12' }}>{stats.pending}</h3>
          <p>⏳ Pending Approval</p>
        </div>
      </div>

      <div className="card">
        <h3>Filter by Status</h3>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <button
            className={filter === 'all' ? 'btn btn-primary' : 'btn'}
            onClick={() => setFilter('all')}
            style={{ backgroundColor: filter === 'all' ? '#667eea' : '#ccc', color: 'white' }}
          >
            All ({stats.total})
          </button>
          <button
            className={filter === 'accepted' ? 'btn btn-success' : 'btn'}
            onClick={() => setFilter('accepted')}
            style={{ backgroundColor: filter === 'accepted' ? '#27ae60' : '#ccc', color: 'white' }}
          >
            Accepted ({stats.accepted})
          </button>
          <button
            className={filter === 'pending' ? 'btn' : 'btn'}
            onClick={() => setFilter('pending')}
            style={{ backgroundColor: filter === 'pending' ? '#f39c12' : '#ccc', color: 'white' }}
          >
            Pending ({stats.pending})
          </button>
          <button
            className={filter === 'rejected' ? 'btn btn-danger' : 'btn'}
            onClick={() => setFilter('rejected')}
            style={{ backgroundColor: filter === 'rejected' ? '#e74c3c' : '#ccc', color: 'white' }}
          >
            Rejected ({stats.rejected})
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Transaction Details ({filteredTransactions.length})</h3>
        {filteredTransactions.length === 0 ? (
          <p>No transactions found with the selected filter.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Sender Account</th>
                <th>Receiver Account</th>
                <th>Amount</th>
                <th>Date/Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(transaction => {
                const statusColors = getStatusColor(transaction.status);
                return (
                  <tr key={transaction.transaction_id}>
                    <td><strong>#{transaction.transaction_id}</strong></td>
                    <td>
                      {getAccountDisplay(transaction.sender_id)}
                    </td>
                    <td>
                      {getAccountDisplay(transaction.receiver_id)}
                    </td>
                    <td><strong>${parseFloat(transaction.amount).toFixed(2)}</strong></td>
                    <td>{new Date(transaction.transaction_time).toLocaleString()}</td>
                    <td>
                      <span style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '4px',
                        backgroundColor: statusColors.bg,
                        color: statusColors.color,
                        fontWeight: 'bold'
                      }}>
                        {transaction.status.toUpperCase()}
                      </span>
                      {transaction.rejection_reason && (
                        <div style={{ fontSize: '0.85rem', color: '#721c24', marginTop: '0.3rem' }}>
                          Reason: {transaction.rejection_reason}
                        </div>
                      )}
                    </td>
                    <td>
                      {transaction.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '0.3rem', flexDirection: 'column' }}>
                          <button
                            className="btn btn-success"
                            onClick={() => handleApproveTransaction(transaction.transaction_id)}
                            style={{ fontSize: '0.85rem', padding: '0.3rem 0.6rem' }}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleRejectTransaction(transaction.transaction_id, 'Admin rejected')}
                            style={{ fontSize: '0.85rem', padding: '0.3rem 0.6rem' }}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Transaction Flow Notes</h2>
        <ul style={{ lineHeight: '1.8', color: '#555' }}>
          <li>✓ <strong>Initiate Transfer:</strong> Admin creates new transfer (step 1-3 of sequence)</li>
          <li>✓ <strong>Validate Funds (Include):</strong> System validates sender balance automatically</li>
          <li>✓ <strong>Pending Status:</strong> Transactions created with "pending" status awaiting approval</li>
          <li>✓ <strong>Approve Transaction:</strong> If balance valid, funds transferred and status = "accepted"</li>
          <li>✓ <strong>Reject Transaction:</strong> If balance insufficient, status = "rejected" with reason</li>
          <li>💡 <strong>Balance Updates:</strong> Accounts updated only when transaction approved</li>
        </ul>
      </div>
    </div>
  );
}

export default TransactionMonitoring;
