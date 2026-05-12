import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';

function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone_number: '',
    address: '',
    birthday: '',
    national_id: '',
    profession: ''
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const response = await apiService.getCustomers();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error loading customers:', error);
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
      if (editingId) {
        await apiService.updateCustomer(editingId, formData);
      } else {
        await apiService.createCustomer(formData);
      }
      await loadCustomers();
      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: '',
        phone_number: '',
        address: '',
        birthday: '',
        national_id: '',
        profession: ''
      });
    } catch (error) {
      console.error('Error saving customer:', error);
      alert('Error saving customer');
    }
  };

  const handleEdit = (customer) => {
    setFormData(customer);
    setEditingId(customer.customer_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await apiService.deleteCustomer(id);
        await loadCustomers();
      } catch (error) {
        console.error('Error deleting customer:', error);
        alert('Error deleting customer');
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      name: '',
      phone_number: '',
      address: '',
      birthday: '',
      national_id: '',
      profession: ''
    });
  };

  if (loading) {
    return <div className="card"><p>Loading customers...</p></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Customer Management</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add New Customer
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3>{editingId ? 'Edit Customer' : 'Add New Customer'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>National ID</label>
              <input
                type="text"
                name="national_id"
                value={formData.national_id}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Birthday</label>
              <input
                type="date"
                name="birthday"
                value={formData.birthday}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Address</label>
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
              {editingId ? 'Update Customer' : 'Add Customer'}
            </button>
            <button type="button" className="btn btn-danger" onClick={handleCancel} style={{ marginLeft: '0.5rem' }}>
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Customers List ({customers.length})</h3>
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(customer => (
                <tr key={customer.customer_id}>
                  <td>{customer.customer_id}</td>
                  <td>{customer.name}</td>
                  <td>{customer.phone_number}</td>
                  <td>{customer.national_id}</td>
                  <td>{customer.profession || '-'}</td>
                  <td>
                    <button className="btn btn-primary" onClick={() => handleEdit(customer)} style={{ marginRight: '0.5rem' }}>
                      Edit
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(customer.customer_id)}>
                      Delete
                    </button>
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

export default CustomerManagement;
