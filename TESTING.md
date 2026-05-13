# Testing Phase

## Testing strategies used

- Unit testing focuses on isolated helpers and auth utilities.
- Integration testing validates API routes with a real MariaDB test database and mocked auth.
- System testing (end-to-end) runs a full user flow across multiple routes to validate cross-module behavior.

## Test cases provided

### Unit tests

- Verify password hashing and validation logic.
- Verify JWT token creation and decoding.
- Verify invalid token handling.

Files:
- backend/tests/unit/test_admin_utils.py
- backend/tests/unit/test_validate_jwt.py

### Integration tests

- Branch CRUD: create, read, update, delete, and empty list.
- Customer CRUD: create, read, update, delete, and empty list.
- Account creation: missing customer, missing branch, missing account type.
- Transaction transfer: invalid payload attributes (edge case in current handler).
- Loan lookup: customer with loans and no loans.
- Admin login: valid credentials.

Files:
- backend/tests/integration/test_branches.py
- backend/tests/integration/test_customers.py
- backend/tests/integration/test_accounts.py
- backend/tests/integration/test_transactions.py
- backend/tests/integration/test_loans.py
- backend/tests/integration/test_admin_login.py

### System tests (end-to-end)

- Full flow: create branch, create customer, create account, fetch account info, list customer accounts, then delete entities.

Files:
- backend/tests/e2e/test_e2e_flow.py

## How system correctness was verified

- API routes are exercised with realistic payloads and database interactions using a dedicated test DB.
- Assertions check HTTP status codes and response payloads to confirm expected behavior.
- CRUD flows confirm data creation, persistence, updates, and deletion.
- Error-path checks validate responses for missing resources and invalid requests.
- End-to-end flow confirms the system works across multiple modules and routes.

## How to run tests

- Start the test DB:
  - docker compose -f docker-compose.test.yml up -d
- Install dependencies:
  - pip install -r requirements.txt -r requirements-test.txt
- Run all tests:
  - pytest
- Run a specific suite:
  - pytest backend/tests/unit
  - pytest backend/tests/integration
  - pytest backend/tests/e2e
