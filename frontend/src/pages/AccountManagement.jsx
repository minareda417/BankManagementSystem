import React, { useState, useEffect } from 'react';
import {useApiService} from '../services/apiService';

function AccountManagement() {
  const apiService = useApiService();
  const [accounts, setAccounts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [accountTypes, setAccountTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '',
    branch_id: '',
    type_id: '',
    balance: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accountsRes, customersRes, branchesRes, typesRes] = await Promise.all([
        apiService.getAccounts(),
        apiService.getCustomers(),
        apiService.getBranches(),
        apiService.getAccountTypes()
      ]);
      setAccounts(accountsRes.data);
      setCustomers(customersRes.data);
      setBranches(branchesRes.data);
      setAccountTypes(typesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.createAccount({
        customer_id: parseInt(formData.customer_id),
        branch_id: parseInt(formData.branch_id),
        type_id: parseInt(formData.type_id),
        balance: parseFloat(formData.balance)
      });
      await loadData();
      setShowForm(false);
      setFormData({
        customer_id: '',
        branch_id: '',
        type_id: '',
        balance: ''
      });
    } catch (error) {
      console.error('Error creating account:', error);
      alert('Error creating account');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setFormData({
      customer_id: '',
      branch_id: '',
      type_id: '',
      balance: ''
    });
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.customer_id === customerId);
    return customer ? customer.name : 'Unknown';
  };

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b.branch_id === branchId);
    return branch ? branch.name : 'Unknown';
  };

  const getAccountTypeName = (typeId) => {
    const type = accountTypes.find(t => t.type_id === typeId);
    return type ? type.name : 'Unknown';
  };

  if (loading) {
    return <div className="card"><p>Loading accounts...</p></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Account Management</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Create New Account
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3>Create New Account</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Customer</label>
              <select
                name="customer_id"
                value={formData.customer_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a customer</option>
                {customers.map(customer => (
                  <option key={customer.customer_id} value={customer.customer_id}>
                    {customer.name} ({customer.customer_id})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Branch</label>
              <select
                name="branch_id"
                value={formData.branch_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a branch</option>
                {branches.map(branch => (
                  <option key={branch.branch_id} value={branch.branch_id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Account Type</label>
              <select
                name="type_id"
                value={formData.type_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select account type</option>
                {accountTypes.map(type => (
                  <option key={type.type_id} value={type.type_id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Initial Balance</label>
              <input
                type="number"
                name="balance"
                value={formData.balance}
                onChange={handleInputChange}
                step="0.01"
                required
              />
            </div>
            <button type="submit" className="btn btn-success">Create Account</button>
            <button type="button" className="btn btn-danger" onClick={handleCancel} style={{ marginLeft: '0.5rem' }}>
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Accounts List ({accounts.length})</h3>
        {accounts.length === 0 ? (
          <p>No accounts found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Account ID</th>
                <th>Customer</th>
                <th>Branch</th>
                <th>Type</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map(account => (
                <tr key={account.account_id}>
                  <td>{account.account_id}</td>
                  <td>{getCustomerName(account.customer_id)}</td>
                  <td>{getBranchName(account.branch_id)}</td>
                  <td>{getAccountTypeName(account.type_id)}</td>
                  <td>${parseFloat(account.balance).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AccountManagement;
