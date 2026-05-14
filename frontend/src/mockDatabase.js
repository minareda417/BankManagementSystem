// Mock/Dummy Database with localStorage persistence
const initialData = {
  customers: [
    {
      customerId: 1,
      name: "Ahmed Hassan",
      phoneNumber: "01000000001",
      address: "123 Cairo Street, Cairo",
      birthday: "1990-01-15",
      nationalId: "25001011234567",
      profession: "Engineer"
    },
    {
      customerId: 2,
      name: "Fatima Mohamed",
      phoneNumber: "01111111111",
      address: "456 Alexandria Ave, Alexandria",
      birthday: "1992-05-20",
      nationalId: "25002021234567",
      profession: "Doctor"
    },
    {
      customerId: 3,
      name: "Omar Khalid",
      phoneNumber: "01222222222",
      address: "789 Giza Road, Giza",
      birthday: "1988-03-10",
      nationalId: "25003031234567",
      profession: "Accountant"
    }
  ],

  branches: [
    {
      branchId: 1,
      name: "Cairo Downtown",
      address: "100 Tahrir Square, Cairo"
    },
    {
      branchId: 2,
      name: "Alexandria Beach",
      address: "50 Corniche, Alexandria"
    },
    {
      branchId: 3,
      name: "Giza West",
      address: "200 Pyramid Road, Giza"
    }
  ],

  accountTypes: [
    {
      typeId: 1,
      name: "Savings Account",
      interestRate: 0.03,
      minBalanceRequired: 500.00
    },
    {
      typeId: 2,
      name: "Checking Account",
      interestRate: 0.01,
      minBalanceRequired: 1000.00
    },
    {
      typeId: 3,
      name: "Business Account",
      interestRate: 0.02,
      minBalanceRequired: 5000.00
    }
  ],

  accounts: [
    {
      accountId: 1,
      customerId: 1,
      branchId: 1,
      typeId: 1,
      balance: 15000.50
    },
    {
      accountId: 2,
      customerId: 2,
      branchId: 2,
      typeId: 2,
      balance: 25000.00
    },
    {
      accountId: 3,
      customerId: 3,
      branchId: 3,
      typeId: 1,
      balance: 45000.75
    },
    {
      accountId: 4,
      customerId: 1,
      branchId: 1,
      typeId: 3,
      balance: 100000.00
    }
  ],

  transactions: [
    {
      transactionId: 1,
      senderId: 1,
      receiverId: 2,
      transactionTime: "2026-05-10T10:30:00",
      amount: 500.00,
      status: "accepted"
    },
    {
      transactionId: 2,
      senderId: 2,
      receiverId: 3,
      transactionTime: "2026-05-11T14:15:00",
      amount: 1000.00,
      status: "accepted"
    },
    {
      transactionId: 3,
      senderId: 3,
      receiverId: 1,
      transactionTime: "2026-05-12T09:00:00",
      amount: 250.00,
      status: "pending"
    },
    {
      transactionId: 4,
      senderId: 1,
      receiverId: 3,
      transactionTime: "2026-05-12T11:30:00",
      amount: 50000.00,
      status: "rejected",
      rejectionReason: "Insufficient balance"
    }
  ],

  loanTypes: [
    {
      loanTypeId: 1,
      name: "Personal Loan",
      interestRate: 0.08,
      isSecured: false,
      durationInMonths: 36
    },
    {
      loanTypeId: 2,
      name: "Home Loan",
      interestRate: 0.05,
      isSecured: true,
      durationInMonths: 240
    },
    {
      loanTypeId: 3,
      name: "Auto Loan",
      interestRate: 0.06,
      isSecured: true,
      durationInMonths: 60
    }
  ],

  loans: [
    {
      loanId: 1,
      customerId: 1,
      loanTypeId: 2,
      principalAmount: 500000.00,
      currentBalance: 450000.00,
      originationDate: "2023-01-15",
      maturityDate: "2043-01-15",
      status: "Active"
    },
    {
      loanId: 2,
      customerId: 2,
      loanTypeId: 1,
      principalAmount: 50000.00,
      currentBalance: 35000.00,
      originationDate: "2024-06-01",
      maturityDate: "2027-06-01",
      status: "Active"
    },
    {
      loanId: 3,
      customerId: 3,
      loanTypeId: 3,
      principalAmount: 150000.00,
      currentBalance: 120000.00,
      originationDate: "2022-03-20",
      maturityDate: "2027-03-20",
      status: "Active"
    },
    {
      loanId: 4,
      customerId: 1,
      loanTypeId: 1,
      principalAmount: 25000.00,
      currentBalance: 0.00,
      originationDate: "2023-01-01",
      maturityDate: "2026-01-01",
      status: "Closed"
    },
    {
      loanId: 5,
      customerId: 2,
      loanTypeId: 3,
      principalAmount: 75000.00,
      currentBalance: 65000.00,
      originationDate: "2021-06-15",
      maturityDate: "2026-06-15",
      status: "Defaulted"
    }
  ],

  loanPayments: [
    {
      paymentId: 1,
      loanId: 1,
      paymentDate: "2026-04-15",
      totalAmountPaid: 5000.00,
      principalPortion: 4000.00,
      interestPortion: 1000.00,
      lateFeeAssessed: 0.00
    },
    {
      paymentId: 2,
      loanId: 2,
      paymentDate: "2026-05-01",
      totalAmountPaid: 1500.00,
      principalPortion: 1200.00,
      interestPortion: 300.00,
      lateFeeAssessed: 0.00
    }
  ],

  admins: [
    {
      adminId: 1,
      name: "Admin User",
      username: "admin",
      password: "admin123",
      email: "admin@bank.com",
      address: "999 Admin Street, Cairo",
      phoneNumber: "01000000000"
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
