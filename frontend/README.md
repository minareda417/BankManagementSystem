# Bank Management System - Frontend

A React-based frontend for the Bank Management System, featuring mock data for testing without a live database connection.

## Features

- **Dashboard**: Overview of key statistics (customers, accounts, transactions, loans)
- **Customer Management**: Create, read, update, and delete customer records
- **Account Management**: View and manage customer accounts
- **Transaction Management**: Perform fund transfers between accounts
- **Loan Management**: View active loans and payment history

## Setup Instructions

### Prerequisites

- Node.js 16+ and npm installed

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

### Running the Development Server

Start the development server on port 5173:
```bash
npm run dev
```

Then open your browser and navigate to `http://localhost:5173`

### Building for Production

Create an optimized production build:
```bash
npm run build
```

The build output will be in the `dist` directory.

## Mock Database

The application uses mock/dummy data stored in `src/mockDatabase.js` for testing without a real database.

### Switching Between Mock and Real API

To switch between mock data and the real backend API:

1. Open `src/services/apiService.js`
2. Change the `USE_MOCK_DATA` variable:
   - `true` = Use mock data (testing)
   - `false` = Use real backend API

Current setting: **USE_MOCK_DATA = true** (Mock data enabled)

### Mock Data Included

- **3 Customers** with complete profiles
- **3 Branches** across different locations
- **3 Account Types** with different interest rates
- **4 Accounts** with various balances
- **3 Transactions** with different statuses
- **3 Loan Types** (Personal, Home, Auto)
- **3 Active Loans** with payment histories
- **2 Loan Payments** recorded

## Testing Workflow

1. **Dashboard**: View system statistics
2. **Customers**: Test CRUD operations on customer records
3. **Accounts**: Create new accounts and view existing ones
4. **Transactions**: Perform fund transfers between accounts
5. **Loans**: View active loans and their payment history

## Architecture

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── CustomerManagement.jsx
│   │   ├── AccountManagement.jsx
│   │   ├── TransactionManagement.jsx
│   │   └── LoanManagement.jsx
│   ├── services/
│   │   └── apiService.js (API integration with mock/real toggle)
│   ├── mockDatabase.js (Mock data for testing)
│   ├── App.jsx (Main app component)
│   ├── App.css (Global styles)
│   └── main.jsx (React entry point)
├── index.html
├── vite.config.js
└── package.json
```

## API Integration

When ready to integrate with the real backend:

1. Ensure the backend is running on `http://localhost:8000`
2. Update `USE_MOCK_DATA = false` in `src/services/apiService.js`
3. The frontend will automatically proxy requests to the backend via Vite's proxy configuration

## Notes

- The mock database is in-memory and resets on page refresh
- All transactions are simulated with immediate acceptance
- Account balances are managed in real-time for testing
- Loan payments can be viewed but not edited in the mock environment
