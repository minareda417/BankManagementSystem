# Bank Management System - Admin Panel

## Overview
This frontend is an admin-only portal for managing customers, accounts, transactions, and loans. It is designed to work with the FastAPI backend and a MariaDB database.

## Key Features
- Admin authentication via JWT issued by the backend at /api/v1/auth/login.
- Dashboard metrics for total customers, accounts, transactions, and loans.
- Customer management: list, create, update, delete, and client-side search after data is loaded.
- Account management: list all accounts and create new accounts linked to customers, branches, and account types.
- Transaction monitoring: list, filter by status, initiate transfers, approve, or reject transactions.
- Loan management: list loans, filter by status, create new loans, approve or reject applications, and record loan payments.

## Running the Admin Panel
1) Start the backend API and database.
2) Start the frontend.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Authentication and Session
- Login sends credentials to http://localhost:8000/api/v1/auth/login.
- The JWT token and username are stored in localStorage via the AuthContext provider.
- All API calls include the Bearer token in the Authorization header.

## Configuration Notes
- The API base URL is defined in src/services/apiService.jsx and defaults to http://localhost:8000/api/v1.
- Ensure the backend is running at http://localhost:8000 or update VITE_API_BASE_URL accordingly.

## Admin Pages
- Admin Dashboard: aggregated metrics across customers, accounts, transactions, and loans.
- Customer Management: create, edit, delete, and search customers.
- Account Management: create accounts and view balances and ownership details.
- Transaction Monitoring: initiate transfers and approve or reject transactions.
- Loan Approval System: create loans, view status, approve or reject, and record payments.
