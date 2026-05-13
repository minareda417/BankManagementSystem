// Mock/Dummy Database with localStorage persistence
const initialData = {
  customers: [
    {
      customer_id: 1,
      name: "Ahmed Hassan",
      phone_number: "01000000001",
      address: "123 Cairo Street, Cairo",
      birthday: "1990-01-15",
      national_id: "25001011234567",
      profession: "Engineer"
    },
    {
      customer_id: 2,
      name: "Fatima Mohamed",
      phone_number: "01111111111",
      address: "456 Alexandria Ave, Alexandria",
      birthday: "1992-05-20",
      national_id: "25002021234567",
      profession: "Doctor"
    },
    {
      customer_id: 3,
      name: "Omar Khalid",
      phone_number: "01222222222",
      address: "789 Giza Road, Giza",
      birthday: "1988-03-10",
      national_id: "25003031234567",
      profession: "Accountant"
    }
  ],

  branches: [
    {
      branch_id: 1,
      name: "Cairo Downtown",
      address: "100 Tahrir Square, Cairo"
    },
    {
      branch_id: 2,
      name: "Alexandria Beach",
      address: "50 Corniche, Alexandria"
    },
    {
      branch_id: 3,
      name: "Giza West",
      address: "200 Pyramid Road, Giza"
    }
  ],

  accountTypes: [
    {
      type_id: 1,
      name: "Savings Account",
      interest_rate: 0.03,
      min_balance_required: 500.00
    },
    {
      type_id: 2,
      name: "Checking Account",
      interest_rate: 0.01,
      min_balance_required: 1000.00
    },
    {
      type_id: 3,
      name: "Business Account",
      interest_rate: 0.02,
      min_balance_required: 5000.00
    }
  ],

  accounts: [
    {
      account_id: 1,
      customer_id: 1,
      branch_id: 1,
      type_id: 1,
      balance: 15000.50
    },
    {
      account_id: 2,
      customer_id: 2,
      branch_id: 2,
      type_id: 2,
      balance: 25000.00
    },
    {
      account_id: 3,
      customer_id: 3,
      branch_id: 3,
      type_id: 1,
      balance: 45000.75
    },
    {
      account_id: 4,
      customer_id: 1,
      branch_id: 1,
      type_id: 3,
      balance: 100000.00
    }
  ],

  transactions: [
    {
      transaction_id: 1,
      sender_id: 1,
      receiver_id: 2,
      transaction_time: "2026-05-10T10:30:00",
      amount: 500.00,
      status: "accepted"
    },
    {
      transaction_id: 2,
      sender_id: 2,
      receiver_id: 3,
      transaction_time: "2026-05-11T14:15:00",
      amount: 1000.00,
      status: "accepted"
    },
    {
      transaction_id: 3,
      sender_id: 3,
      receiver_id: 1,
      transaction_time: "2026-05-12T09:00:00",
      amount: 250.00,
      status: "pending"
    },
    {
      transaction_id: 4,
      sender_id: 1,
      receiver_id: 3,
      transaction_time: "2026-05-12T11:30:00",
      amount: 50000.00,
      status: "rejected",
      rejection_reason: "Insufficient balance"
    }
  ],

  loanTypes: [
    {
      loan_type_id: 1,
      name: "Personal Loan",
      interest_rate: 0.08,
      is_secured: false,
      duration_in_months: 36
    },
    {
      loan_type_id: 2,
      name: "Home Loan",
      interest_rate: 0.05,
      is_secured: true,
      duration_in_months: 240
    },
    {
      loan_type_id: 3,
      name: "Auto Loan",
      interest_rate: 0.06,
      is_secured: true,
      duration_in_months: 60
    }
  ],

  loans: [
    {
      LoanID: 1,
      CustomerID: 1,
      LoanTypeID: 2,
      PrincipalAmount: 500000.00,
      CurrentBalance: 450000.00,
      OriginationDate: "2023-01-15",
      MaturityDate: "2043-01-15",
      Status: "Active"
    },
    {
      LoanID: 2,
      CustomerID: 2,
      LoanTypeID: 1,
      PrincipalAmount: 50000.00,
      CurrentBalance: 35000.00,
      OriginationDate: "2024-06-01",
      MaturityDate: "2027-06-01",
      Status: "Active"
    },
    {
      LoanID: 3,
      CustomerID: 3,
      LoanTypeID: 3,
      PrincipalAmount: 150000.00,
      CurrentBalance: 120000.00,
      OriginationDate: "2022-03-20",
      MaturityDate: "2027-03-20",
      Status: "Active"
    },
    {
      LoanID: 4,
      CustomerID: 1,
      LoanTypeID: 1,
      PrincipalAmount: 25000.00,
      CurrentBalance: 0.00,
      OriginationDate: "2023-01-01",
      MaturityDate: "2026-01-01",
      Status: "Closed"
    },
    {
      LoanID: 5,
      CustomerID: 2,
      LoanTypeID: 3,
      PrincipalAmount: 75000.00,
      CurrentBalance: 65000.00,
      OriginationDate: "2021-06-15",
      MaturityDate: "2026-06-15",
      Status: "Defaulted"
    }
  ],

  loanPayments: [
    {
      PaymentID: 1,
      LoanID: 1,
      PaymentDate: "2026-04-15",
      TotalAmountPaid: 5000.00,
      PrincipalPortion: 4000.00,
      InterestPortion: 1000.00,
      LateFeeAssessed: 0.00
    },
    {
      PaymentID: 2,
      LoanID: 2,
      PaymentDate: "2026-05-01",
      TotalAmountPaid: 1500.00,
      PrincipalPortion: 1200.00,
      InterestPortion: 300.00,
      LateFeeAssessed: 0.00
    }
  ],

  admins: [
    {
      admin_id: 1,
      name: "Admin User",
      username: "admin",
      password: "admin123",
      email: "admin@bank.com",
      address: "999 Admin Street, Cairo",
      phone_number: "01000000000"
    }
  ]
};

// Initialize or load from localStorage
function initializeDatabase() {
  try {
    const stored = localStorage.getItem('bankManagementDB');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.warn('Failed to load database from localStorage:', error);
  }
  return JSON.parse(JSON.stringify(initialData));
}

// Create reactive database object
export let mockDatabase = initializeDatabase();

// Save database to localStorage
export function saveMockDatabase() {
  try {
    localStorage.setItem('bankManagementDB', JSON.stringify(mockDatabase));
  } catch (error) {
    console.error('Failed to save database to localStorage:', error);
  }
}

// Reset database to initial state
export function resetMockDatabase() {
  mockDatabase = JSON.parse(JSON.stringify(initialData));
  saveMockDatabase();
}
