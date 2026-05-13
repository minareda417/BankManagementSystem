# Bank Management System - Frontend Setup Guide

## ✅ What Has Been Created

A complete React.js frontend for the Bank Management System with:

### Pages Implemented:
1. **Login Page** - Admin authentication
2. **Admin Dashboard** - Overview with key statistics
3. **Customer Management** - Add, edit, delete customers
4. **Account Management** - Create and view accounts
5. **Transaction Monitoring** - Transfer funds between accounts
6. **Loan Approval System** - View loans and payment history

### Features:
- ✓ Responsive design (works on desktop and mobile)
- ✓ Mock/dummy database for testing (no real DB needed)
- ✓ Easy toggle between mock data and real API
- ✓ All CRUD operations implemented
- ✓ Transaction system with fund transfers
- ✓ Professional UI with navigation and styling

## 🚀 Quick Start

### 1. Install Node.js (if not already installed)
- Download from: https://nodejs.org/
- Choose the LTS (Long Term Support) version
- Install and verify: `node --version` and `npm --version`

### 2. Install Dependencies
```bash
cd frontend
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

The app will open at: **http://localhost:5173**

## 🧪 Testing with Mock Data

The frontend is **pre-configured to use mock data** - no backend setup needed!

### Mock Data Includes:
- 3 sample customers
- 3 branches
- 4 accounts with balances
- 3 transactions
- 3 loans with payment history
- Admin user

### Test These Features:
1. View dashboard statistics
2. Add a new customer
3. Create a new account
4. Transfer funds between accounts
5. View loan details and payment history

## 🔄 Switching to Real Backend

When ready to connect to the real backend:

1. **Start your backend** (should be running on `http://localhost:8000`)
2. **Open**: `frontend/src/services/apiService.js`
3. **Reload** the browser

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/              # Page components
│   │   ├── AdminDashboard.jsx
│   │   ├── CustomerManagement.jsx
│   │   ├── AccountManagement.jsx
│   │   ├── TransactionMonitoring.jsx
│   │   ├── AdminLogin.jsx
│   │   └── LoanApprovalSystem.jsx
│   ├── services/
│   │   └── apiService.js   # API service
│   ├── App.jsx             # Main app
│   ├── App.css             # Styling
│   ├── main.jsx            # Entry point
│   └── context/Auth
│       └── AuthContext.jsx     # Authentication context
├── index.html
├── package.json
├── package-lock.json
├── ADMIN_PANEL_README.md
├── vite.config.js          # Vite configuration
└── README.md
```

## 🎨 UI Overview

- **Navigation Bar**: Purple gradient with menu buttons
- **Cards**: White cards with content sections
- **Forms**: Full-width inputs with validation
- **Tables**: Clean, sortable data display
- **Buttons**: Color-coded (Primary/Success/Danger)
- **Alerts**: Status badges in transactions

## 📝 Development Commands

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## ⚙️ Configuration

### API Endpoints (when using real backend):
- `GET/POST /api/v1/customers` - Customer management
- `GET/POST /api/v1/accounts` - Account management
- `GET /api/v1/transactions` - View transactions
- `POST /api/v1/transactions/transfer` - Fund transfers
- `GET /api/v1/loans` - Loan information


## 🐛 Troubleshooting

### Port Already in Use:
If port 5173 is busy, Vite will use the next available port. Check console output.

### Module Not Found:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```