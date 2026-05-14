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
    customerId: '',
    branchId: '',
    typeId: '',
    balance: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accountsRes, customersRes, branchesRes, typesRes] = await Promise.all([
        apiService.getAllAccounts(),
        apiService.getCustomers(),
        apiService.getAllBranches(),
        apiService.getAllAccountTypes()
      ]);
      setAccounts(accountsRes);
      setCustomers(customersRes);
      setBranches(branchesRes);
      setAccountTypes(typesRes);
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
        customerId: parseInt(formData.customerId),
        branchId: parseInt(formData.branchId),
        typeId: parseInt(formData.typeId),
        balance: parseFloat(formData.balance)
      });
      await loadData();
      setShowForm(false);
      setFormData({
        customerId: '',
        branchId: '',
        typeId: '',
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
      customerId: '',
      branchId: '',
      typeId: '',
      balance: ''
    });
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.customerId === customerId);
    return customer ? customer.name : 'Unknown';
  };

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b.branchId === branchId);
    return branch ? branch.name : 'Unknownnn';
  };

  const getAccountTypeName = (typeId) => {
    const type = accountTypes.find(t => t.typeId === typeId);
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
                name="customerId"
                value={formData.customerId}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a customer</option>
                {customers.map(customer => (
                  <option key={customer.customerId} value={customer.customerId}>
                    {customer.name} ({customer.customerId})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Branch</label>
              <select
                name="branchId"
                value={formData.branchId}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a branch</option>
                {branches.map(branch => (
                  <option key={branch.branchId} value={branch.branchId}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Account Type</label>
              <select
                name="typeId"
                value={formData.typeId}
                onChange={handleInputChange}
                required
              >
                <option value="">Select account type</option>
                {accountTypes.map(type => (
                  <option key={type.typeId} value={type.typeId}>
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
                <tr key={account.accountId}>
                  <td>{account.accountId}</td>
                  <td>{getCustomerName(account.customerId)}</td>
                  <td>{getBranchName(account.branchId)}</td>
                  <td>{getAccountTypeName(account.typeId)}</td>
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
