# Bank Management System (Admin Portal)

## Overview
Bank Management System is an admin-only portal for managing branches, customers, accounts, transactions, and loans. The system consists of a React (Vite) frontend, a FastAPI backend, and a MariaDB database. Authentication uses JWT tokens and the API enforces Bearer token access on protected routes.

All API JSON payloads use camelCase, and endpoints are grouped under /api/v1.

## Architecture
- Frontend: React 18 + Vite with AuthContext for session state.
- Backend: FastAPI with modular routers and SQLAlchemy ORM.
- Database: MariaDB with triggers to update account balances on accepted transactions.

## Features
- Admin authentication with JWT (md5_crypt password verification).
- Customer CRUD, account creation, and account listing.
- Transaction creation and approval or rejection.
- Loan creation, approval or rejection, and payment recording.
- Dashboard metrics for customers, accounts, transactions, and loans.

## Project Structure
- backend: FastAPI app, routers, ORM models, and tests.
- frontend: React admin portal and AuthContext.
- db: SQL schema, seed data, and Docker files.

## SDLC Summary

### Requirements Phase
- Admin-only portal for centralized banking operations.
- REST API backed by MariaDB with JWT authentication.
- CRUD for customers, accounts, and transactions; full loan lifecycle.

### Design Phase
- Client-server architecture with a decoupled React frontend.
- AuthContext stores the JWT and username in localStorage.
- BrowserRouter provides routing context while page switching uses internal state.
- Database triggers update account balances on accepted transactions.

#### System Models (UML Diagrams)
$$Insert Use Case Diagram Here$$

$$Insert Sequence Diagram Here$$

$$Insert Activity Diagram Here$$

$$Insert Class Diagram Here$$

$$Insert State Machine Diagram Here$$

### Implementation Phase
- Frontend: React, Context API, and Axios for API calls.
- Backend: FastAPI routers with JWT middleware and SQLAlchemy models.
- Database: MariaDB schema with triggers and seed data.

### Testing Phase
- Unit tests for password hashing and JWT utilities.
- Integration tests for API routes using a Dockerized MariaDB test database.
- End-to-end workflow tests across branches, customers, and accounts.

See TESTING.md for detailed steps.

### Maintenance Phase
- Monitor database performance and rotate JWT secrets.
- Plan API route alignment and customer-facing expansion.
- Improve auth error handling and add reporting exports.

## Getting Started

### Quick Start (Docker)
1) Pull the database image:

```bash
docker pull minaredan/bank_db:latest
```

2) Start all services:

```bash
docker compose up --build
```

3) Open the app:
- Frontend: http://localhost:5173
- API: http://localhost:8000/api/v1

### Backend
1) Create the database and seed data (optional):
- Use db/init.sql and db/seed_bank_data.sql in MariaDB.

2) Install backend dependencies:

```bash
pip install -r requirements.txt
```

3) Run the API:

```bash
python backend/main.py
```

The API listens on http://localhost:8000

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on http://localhost:5173

### Tests

```bash
docker compose -f docker-compose.test.yml up -d
pip install -r requirements.txt -r requirements-test.txt
pytest
```

## Notes
- The API base URL is defined in frontend/src/services/apiService.jsx and defaults to http://localhost:8000/api/v1.
- Admin credentials come from the Admin table in MariaDB (see db/seed_bank_data.sql).
