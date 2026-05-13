import axios from 'axios';
import { mockDatabase, saveMockDatabase } from '../mockDatabase';

// Toggle this to switch between mock data and real API
const USE_MOCK_DATA = true;
const API_BASE = 'http://localhost:8000/api/v1';

class ApiService {
  // Authentication methods
  async authenticateAdmin(username, password) {
    if (USE_MOCK_DATA) {
      const admin = mockDatabase.admins.find(a => a.username === username && a.password === password);
      if (!admin) {
        throw new Error('Invalid credentials');
      }
      return {
        data: {
          admin_id: admin.admin_id,
          name: admin.name,
          username: admin.username,
          email: admin.email
        }
      };
    }
    return axios.post(`${API_BASE}/admins/login`, { username, password });
  }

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

  async searchCustomers(query, searchBy = 'national_id') {
    if (USE_MOCK_DATA) {
      const results = mockDatabase.customers.filter(c => {
        if (searchBy === 'national_id') return c.national_id?.includes(query);
        if (searchBy === 'phone_number') return c.phone_number?.includes(query);
        if (searchBy === 'name') return c.name?.toLowerCase().includes(query.toLowerCase());
        return false;
      });
      return { data: results };
    }
    return axios.get(`${API_BASE}/customers/search?q=${query}&by=${searchBy}`);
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

      const newTransaction = {
        transaction_id: Math.max(...mockDatabase.transactions.map(t => t.transaction_id), 0) + 1,
        sender_id: senderAccountId,
        receiver_id: receiverAccountId,
        transaction_time: new Date().toISOString(),
        amount: amount,
        status: "pending"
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

  async approveTransaction(transactionId) {
    if (USE_MOCK_DATA) {
      const transaction = mockDatabase.transactions.find(t => t.transaction_id === transactionId);
      if (!transaction) throw new Error('Transaction not found');

      const senderAccount = mockDatabase.accounts.find(a => a.account_id === transaction.sender_id);
      const receiverAccount = mockDatabase.accounts.find(a => a.account_id === transaction.receiver_id);

      if (!senderAccount || !receiverAccount) throw new Error('Account not found');

      if (senderAccount.balance < transaction.amount) {
        transaction.status = 'rejected';
        transaction.rejection_reason = 'Insufficient balance';
        saveMockDatabase();
        return { data: transaction };
      }

      senderAccount.balance -= transaction.amount;
      receiverAccount.balance += transaction.amount;
      transaction.status = 'accepted';
      delete transaction.rejection_reason;
      saveMockDatabase();
      return { data: transaction };
    }
    return axios.post(`${API_BASE}/transactions/${transactionId}/approve`);
  }

  async rejectTransaction(transactionId, reason = '') {
    if (USE_MOCK_DATA) {
      const transaction = mockDatabase.transactions.find(t => t.transaction_id === transactionId);
      if (!transaction) throw new Error('Transaction not found');
      transaction.status = 'rejected';
      transaction.rejection_reason = reason || 'Admin rejected';
      saveMockDatabase();
      return { data: transaction };
    }
    return axios.post(`${API_BASE}/transactions/${transactionId}/reject`, { reason });
  }

  async createLoan(loanData) {
    if (USE_MOCK_DATA) {
      const newLoan = {
        ...loanData,
        LoanID: Math.max(...mockDatabase.loans.map(l => l.LoanID), 0) + 1,
        Status: 'Pending Approval'
      };
      mockDatabase.loans.push(newLoan);
      saveMockDatabase();
      return { data: newLoan };
    }
    return axios.post(`${API_BASE}/loans`, loanData);
  }

  async approveLoan(loanId) {
    if (USE_MOCK_DATA) {
      const loan = mockDatabase.loans.find(l => l.LoanID === loanId);
      if (!loan) throw new Error('Loan not found');
      loan.Status = 'Active';
      const customerAccounts = mockDatabase.accounts.filter(a => a.customer_id === loan.CustomerID);
      if (customerAccounts.length > 0) {
        customerAccounts[0].balance += loan.PrincipalAmount;
      }
      saveMockDatabase();
      return { data: loan };
    }
    return axios.post(`${API_BASE}/loans/${loanId}/approve`);
  }

  async rejectLoan(loanId, reason = '') {
    if (USE_MOCK_DATA) {
      const loan = mockDatabase.loans.find(l => l.LoanID === loanId);
      if (!loan) throw new Error('Loan not found');
      mockDatabase.loans = mockDatabase.loans.filter(l => l.LoanID !== loanId);
      saveMockDatabase();
      return { data: { success: true, reason } };
    }
    return axios.post(`${API_BASE}/loans/${loanId}/reject`, { reason });
  }

  async recordLoanPayment(loanId, paymentData) {
    if (USE_MOCK_DATA) {
      const loan = mockDatabase.loans.find(l => l.LoanID === loanId);
      if (!loan) throw new Error('Loan not found');

      const newPayment = {
        PaymentID: Math.max(...mockDatabase.loanPayments.map(p => p.PaymentID), 0) + 1,
        LoanID: loanId,
        PaymentDate: paymentData.paymentDate || new Date().toISOString().split('T')[0],
        TotalAmountPaid: paymentData.totalAmountPaid,
        PrincipalPortion: paymentData.principalPortion,
        InterestPortion: paymentData.interestPortion,
        LateFeeAssessed: paymentData.lateFeeAssessed || 0.00
      };

      loan.CurrentBalance -= paymentData.principalPortion;
      if (loan.CurrentBalance <= 0) {
        loan.CurrentBalance = 0;
        loan.Status = 'Closed';
      }

      mockDatabase.loanPayments.push(newPayment);
      saveMockDatabase();
      return { data: newPayment };
    }
    return axios.post(`${API_BASE}/loans/${loanId}/payments`, paymentData);
  }

  async updateLoanStatus(loanId, newStatus) {
    if (USE_MOCK_DATA) {
      const loan = mockDatabase.loans.find(l => l.LoanID === loanId);
      if (!loan) throw new Error('Loan not found');
      loan.Status = newStatus;
      saveMockDatabase();
      return { data: loan };
    }
    return axios.put(`${API_BASE}/loans/${loanId}/status`, { status: newStatus });
  }
}

export default new ApiService();
