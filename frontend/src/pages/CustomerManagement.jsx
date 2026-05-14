import React, { useState, useEffect } from 'react';
import {useApiService} from '../services/apiService';

function CustomerManagement() {
  const apiService = useApiService();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchPhase, setSearchPhase] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('nationalId');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    address: '',
    birthday: '',
    nationalId: '',
    profession: ''
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const response = await apiService.getCustomers();
      setCustomers(response);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSearchResults([]);

    if (!searchQuery.trim()) {
      setErrorMessage('Please enter a search value');
      return;
    }

    try {
      // Convert query to lowercase for case-insensitive search
      const query = searchQuery.toLowerCase().trim();
      
      // Filter the local customers array instead of making an API call
      const results = customers.filter(customer => {
        const fieldValue = customer[searchType] ? String(customer[searchType]).toLowerCase() : '';
        return fieldValue.includes(query);
      });

      if (results.length > 0) {
        setSearchResults(results);
      } else {
        setErrorMessage('No customers found. You can create a new customer record.');
      }
    } catch (error) {
      setErrorMessage('Error searching customers: ' + error.message);
    }
  };

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setFormData(customer);
    setEditingId(customer.customerId);
    setSearchPhase(false);
  };

  const handleCreateNewAfterSearch = () => {
    setSelectedCustomer(null);
    setFormData({
      name: '',
      phoneNumber: '',
      address: '',
      birthday: '',
      nationalId: '',
      profession: ''
    });
    setEditingId(null);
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
    setErrorMessage('');
    setSuccessMessage('');

    try {
      if (editingId) {
        await apiService.updateCustomer(editingId, formData);
        setSuccessMessage('Customer updated successfully!');
      } else {
        console.log("before create customer")
        await apiService.createCustomer(formData);
        console.log("after create customer")
        setSuccessMessage('Customer created successfully!');
      }
      await loadCustomers();
      resetForm();
    } catch (error) {
      setErrorMessage('Error saving customer: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
      try {
        await apiService.deleteCustomer(id);
        setSuccessMessage('Customer deleted successfully!');
        await loadCustomers();
      } catch (error) {
        setErrorMessage('Error deleting customer: ' + error.message);
      }
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setSearchPhase(false);
    setEditingId(null);
    setSelectedCustomer(null);
    setSearchQuery('');
    setSearchResults([]);
        setFormData({
              name: '',
              phoneNumber: '',
              address: '',
              birthday: '',
              nationalId: '',
              profession: ''
            });
  };

  if (loading) {
    return <div className="card"><p>Loading customers...</p></div>;
  }

  return (
    <div>
      {errorMessage && (
        <div className="card" style={{ backgroundColor: '#f8d7da', borderLeft: '4px solid #e74c3c', color: '#721c24' }}>
          <strong>Error:</strong> {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="card" style={{ backgroundColor: '#d4edda', borderLeft: '4px solid #27ae60', color: '#155724' }}>
          <strong>Success:</strong> {successMessage}
        </div>
      )}

      <div className="card">
        <h2>👥 Customer Management (Admin-Only)</h2>
        <p>Admin view for managing customer profiles. All modifications follow the Search → Update pattern.</p>
      </div>

      <div className="card">
        <h3>Option 1: Create New Customer</h3>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setFormData({
              name: '',
              phoneNumber: '',
              address: '',
              birthday: '',
              nationalId: '',
              profession: ''
            });
            setShowForm(true);
          }}
        >
          + Create New Customer
        </button>
      </div>

      <div className="card" style={{ borderTop: '3px solid #f39c12' }}>
        <h3>Option 2: Update/Delete Customer (Requires Search)</h3>
        <p style={{ color: '#999', fontSize: '0.95rem' }}>
          <strong>Sequence:</strong> Search Customer (by National ID/Phone) → Verify Profile → Edit/Delete
        </p>

        {!showForm || !selectedCustomer ? (
          <div style={{ backgroundColor: '#f9f9f9', padding: '1rem', borderRadius: '4px' }}>
            <h4>Step 1: Search Customer Profile</h4>
            <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                  <label>Search By</label>
                  <select
                    value={searchType}
                    onChange={(e) => setSearchType(e.target.value)}
                  >
                    <option value="nationalId">National ID</option>
                    <option value="phoneNumber">Phone Number</option>
                    <option value="name">Name</option>
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                  <label>Search Value</label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={searchType === 'nationalId' ? 'e.g. 25001011234567' : searchType === 'phoneNumber' ? 'e.g. 01000000001' : 'e.g. Ahmed Hassan'}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
              </div>
            </form>

            {searchResults.length > 0 && (
              <div style={{ backgroundColor: '#d4edda', padding: '1rem', borderRadius: '4px', marginTop: '1rem' }}>
                <h5>Customer Search Results ({searchResults.length} found)</h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {searchResults.map(customer => (
                    <div
                      key={customer.customerId}
                      style={{
                        padding: '0.8rem',
                        backgroundColor: '#fff',
                        border: '1px solid #27ae60',
                        borderRadius: '4px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <strong>{customer.name}</strong>
                        <br />
                        <small style={{ color: '#999' }}>
                          ID: {customer.customerId} | Phone: {customer.phoneNumber} | NationalID: {customer.nationalId}
                        </small>
                      </div>
                      <button
                        className="btn btn-success"
                        onClick={() => handleSelectCustomer(customer)}
                      >
                        Select & Edit
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ backgroundColor: '#d4edda', padding: '1rem', borderRadius: '4px', marginBottom: '1rem' }}>
            <h4>✓ Step 1 Complete: Customer Found</h4>
            <p><strong>Name:</strong> {selectedCustomer.name}</p>
            <p><strong>Phone:</strong> {selectedCustomer.phoneNumber}</p>
            <p><strong>National ID:</strong> {selectedCustomer.nationalId}</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="card">
          <h3>{editingId ? 'Step 2: Edit Customer Profile' : 'Create New Customer'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>National ID *</label>
              <input
                type="text"
                name="nationalId"
                value={formData.nationalId}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Birthday *</label>
              <input
                type="date"
                name="birthday"
                value={formData.birthday}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Address *</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Profession</label>
              <input
                type="text"
                name="profession"
                value={formData.profession}
                onChange={handleInputChange}
              />
            </div>
            <button type="submit" className="btn btn-success">
              {editingId ? 'Update Customer' : 'Create Customer'}
            </button>
            <button type="button" className="btn btn-danger" onClick={resetForm} style={{ marginLeft: '0.5rem' }}>
              Cancel
            </button>
          </form>
        </div>
      )}

      {selectedCustomer && !showForm && (
        <div className="card">
          <h3>Selected Customer Actions</h3>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
            style={{ marginRight: '0.5rem' }}
          >
            Edit This Customer
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              handleDelete(selectedCustomer.customerId);
              resetForm();
            }}
            style={{ marginRight: '0.5rem' }}
          >
            Delete This Customer
          </button>
          <button
            className="btn"
            onClick={resetForm}
          >
            Search Another Customer
          </button>
        </div>
      )}

      <div className="card">
        <h3>All Customers ({customers.length})</h3>
        <p style={{ color: '#999', fontSize: '0.9rem' }}>
          Tip: Use the search function above to update or delete specific customers following the admin workflow.
        </p>
        {customers.length === 0 ? (
          <p>No customers found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>National ID</th>
                <th>Profession</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(customer => (
                <tr
                  key={customer.customerId}
                  style={{
                    backgroundColor: selectedCustomer?.customerId === customer.customerId ? '#d4edda' : 'transparent'
                  }}
                >
                  <td>{customer.customerId}</td>
                  <td>{customer.name}</td>
                  <td>{customer.phoneNumber}</td>
                  <td>{customer.nationalId}</td>
                  <td>{customer.profession || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Admin Workflow Notes</h2>
        <ul style={{ lineHeight: '1.8', color: '#555' }}>
          <li>✓ <strong>Search Step (Include):</strong> Mandatory before editing/deleting existing customers</li>
          <li>✓ <strong>Search By Options:</strong> National ID, Phone Number, or Name</li>
          <li>✓ <strong>Customer Found:</strong> Only after search succeeds can admin proceed to edit/delete</li>
          <li>✓ <strong>Confirmation:</strong> Selected customer info displayed before modification</li>
          <li>💡 <strong>New Customers:</strong> Can create new records directly without search prerequisite</li>
        </ul>
      </div>
    </div>
  );
}

export default CustomerManagement;
