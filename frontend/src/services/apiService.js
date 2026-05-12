import axios from 'axios';
import { mockDatabase, saveMockDatabase } from '../mockDatabase';

// Toggle this to switch between mock data and real API
const USE_MOCK_DATA = true;
const API_BASE = 'http://localhost:8000/api/v1';

class ApiService {
  // Mock data methods
  async getCustomers() {
    if (USE_MOCK_DATA) {
      return { data: mockDatabase.customers };
    }
    return axios.get(`${API_BASE}/customers`);
  }

  async getCustomerById(id) {
    if (USE_MOCK_DATA) {
      const customer = mockDatabase.customers.find(c => c.customer_id === id);
      return { data: customer };
    }
    return axios.get(`${API_BASE}/customers/${id}`);
  }

  async getBranches() {
    if (USE_MOCK_DATA) {
      return { data: mockDatabase.branches };
    }
    return axios.get(`${API_BASE}/branches`);
  }

  async getAccounts() {
    if (USE_MOCK_DATA) {
      return { data: mockDatabase.accounts };
    }
    return axios.get(`${API_BASE}/accounts`);
  }

  async getAccountsByCustomer(customerId) {
    if (USE_MOCK_DATA) {
      const accounts = mockDatabase.accounts.filter(a => a.customer_id === customerId);
      return { data: accounts };
    }
    return axios.get(`${API_BASE}/accounts?customer_id=${customerId}`);
  }

  async getAccountTypes() {
    if (USE_MOCK_DATA) {
      return { data: mockDatabase.accountTypes };
    }
    return axios.get(`${API_BASE}/account-types`);
  }

  async getTransactions() {
    if (USE_MOCK_DATA) {
      return { data: mockDatabase.transactions };
    }
    return axios.get(`${API_BASE}/transactions`);
  }

  async getLoans() {
    if (USE_MOCK_DATA) {
      return { data: mockDatabase.loans };
    }
    return axios.get(`${API_BASE}/loans`);
  }

  async getLoansByCustomer(customerId) {
    if (USE_MOCK_DATA) {
      const loans = mockDatabase.loans.filter(l => l.CustomerID === customerId);
      return { data: loans };
    }
    return axios.get(`${API_BASE}/loans?customer_id=${customerId}`);
  }

  async getLoanTypes() {
    if (USE_MOCK_DATA) {
      return { data: mockDatabase.loanTypes };
    }
    return axios.get(`${API_BASE}/loan-types`);
  }

  async getLoanPayments(loanId) {
    if (USE_MOCK_DATA) {
      const payments = mockDatabase.loanPayments.filter(p => p.LoanID === loanId);
      return { data: payments };
    }
    return axios.get(`${API_BASE}/loans/${loanId}/payments`);
  }

  // Create/Update methods
  async createCustomer(customerData) {
    if (USE_MOCK_DATA) {
      const newCustomer = {
        ...customerData,
        customer_id: Math.max(...mockDatabase.customers.map(c => c.customer_id)) + 1
      };
      mockDatabase.customers.push(newCustomer);
      saveMockDatabase();
      return { data: newCustomer };
    }
    return axios.post(`${API_BASE}/customers`, customerData);
  }

  async updateCustomer(id, customerData) {
    if (USE_MOCK_DATA) {
      const index = mockDatabase.customers.findIndex(c => c.customer_id === id);
      if (index !== -1) {
        mockDatabase.customers[index] = { ...mockDatabase.customers[index], ...customerData };
        saveMockDatabase();
        return { data: mockDatabase.customers[index] };
      }
      throw new Error('Customer not found');
    }
    return axios.put(`${API_BASE}/customers/${id}`, customerData);
  }

  async deleteCustomer(id) {
    if (USE_MOCK_DATA) {
      const index = mockDatabase.customers.findIndex(c => c.customer_id === id);
      if (index !== -1) {
        mockDatabase.customers.splice(index, 1);
        saveMockDatabase();
        return { data: { success: true } };
      }
      throw new Error('Customer not found');
    }
    return axios.delete(`${API_BASE}/customers/${id}`);
  }

  async createAccount(accountData) {
    if (USE_MOCK_DATA) {
      const newAccount = {
        ...accountData,
        account_id: Math.max(...mockDatabase.accounts.map(a => a.account_id)) + 1
      };
      mockDatabase.accounts.push(newAccount);
      saveMockDatabase();
      return { data: newAccount };
    }
    return axios.post(`${API_BASE}/accounts`, accountData);
  }

  async transferFunds(senderAccountId, receiverAccountId, amount) {
    if (USE_MOCK_DATA) {
      const senderAccount = mockDatabase.accounts.find(a => a.account_id === senderAccountId);
      const receiverAccount = mockDatabase.accounts.find(a => a.account_id === receiverAccountId);

      if (!senderAccount || !receiverAccount) {
        throw new Error('Account not found');
      }

      if (senderAccount.balance < amount) {
        throw new Error('Insufficient balance');
      }

      senderAccount.balance -= amount;
      receiverAccount.balance += amount;

      const newTransaction = {
        transaction_id: Math.max(...mockDatabase.transactions.map(t => t.transaction_id)) + 1,
        sender_id: senderAccountId,
        receiver_id: receiverAccountId,
        transaction_time: new Date().toISOString(),
        amount: amount,
        status: 'accepted'
      };

      mockDatabase.transactions.push(newTransaction);
      saveMockDatabase();
      return { data: newTransaction };
    }
    return axios.post(`${API_BASE}/transactions/transfer`, {
      sender_id: senderAccountId,
      receiver_id: receiverAccountId,
      amount: amount
    });
  }
}

export default new ApiService();
