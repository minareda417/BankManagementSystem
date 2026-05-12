# Bank Management System - Frontend Setup Guide

## ✅ What Has Been Created

A complete React.js frontend for the Bank Management System with:

### Pages Implemented:
1. **Dashboard** - Overview with key statistics
2. **Customer Management** - Add, edit, delete customers
3. **Account Management** - Create and view accounts
4. **Transaction Management** - Transfer funds between accounts
5. **Loan Management** - View loans and payment history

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
3. **Change line 4**: `USE_MOCK_DATA = false`
4. **Reload** the browser

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/              # Page components
│   │   ├── Dashboard.jsx
│   │   ├── CustomerManagement.jsx
│   │   ├── AccountManagement.jsx
│   │   ├── TransactionManagement.jsx
│   │   └── LoanManagement.jsx
│   ├── services/
│   │   └── apiService.js   # API service with mock/real toggle
│   ├── mockDatabase.js     # Test data
│   ├── App.jsx             # Main app
│   ├── App.css             # Styling
│   └── main.jsx            # Entry point
├── index.html
├── package.json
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

### Mock Data Toggle:
- File: `src/services/apiService.js`
- Line 4: `const USE_MOCK_DATA = true/false`

## 🐛 Troubleshooting

### Port Already in Use:
If port 5173 is busy, Vite will use the next available port. Check console output.

### Module Not Found:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### API Connection Issues:
- Ensure backend is running on `http://localhost:8000`
- Check browser console (F12) for error messages
- Verify `USE_MOCK_DATA` setting in apiService.js

## 📚 Next Steps

1. **Test the mock data** - Navigate through all pages
2. **Understand the data flow** - Check mockDatabase.js
3. **Customize styling** - Edit App.css
4. **Add more features** - Modify page components
5. **Connect to real backend** - Toggle USE_MOCK_DATA

## 💡 Key Files to Know

- `mockDatabase.js` - Where test data is stored
- `apiService.js` - Handles API calls and data
- `App.jsx` - Main navigation and routing
- `App.css` - All styling

## 🎯 What's Working Right Now

✅ Dashboard with statistics  
✅ Customer CRUD operations  
✅ Account creation and viewing  
✅ Fund transfers between accounts  
✅ Loan and payment history viewing  
✅ Responsive design  
✅ Mock data system  

## Need Help?

Check the README.md in the frontend directory for more detailed information!
