import os
import sys
from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app import app
from backend import db as app_db
from backend.middleware.validateJWT import get_current_user
from backend.models import Base, Branch, Customer, AccountType, Account, LoanType, Loan, Admin

TEST_DB_URL = os.getenv(
    "TEST_DB_URL",
    "mariadb+mariadbconnector://user:123@127.0.0.1:3307/bank_test",
)

engine = create_engine(TEST_DB_URL, pool_pre_ping=True)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def apply_overrides():
    app.dependency_overrides[get_current_user] = lambda: "test-user"
    app.dependency_overrides[app_db.get_db] = override_get_db
    app_db.engine = engine
    app_db.SessionLocal = TestingSessionLocal

    Base.metadata.create_all(bind=engine)
    yield
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(autouse=True)
def clean_db():
    tables = [
        "LoanPayments",
        "Loan",
        "Transactions",
        "Account",
        "Customer",
        "Admin",
        "LoanType",
        "AccountType",
        "Branch",
    ]
    with engine.connect() as conn:
        conn.execute(text("SET FOREIGN_KEY_CHECKS=0;"))
        for table in tables:
            conn.execute(text(f"TRUNCATE TABLE {table};"))
        conn.execute(text("SET FOREIGN_KEY_CHECKS=1;"))
        conn.commit()
    yield


@pytest.fixture
def db_session():
    session = TestingSessionLocal()
    try:
        yield session
        session.commit()
    finally:
        session.close()


@pytest.fixture
def client():
    return TestClient(app)


def create_branch(db_session, name="Main Branch", address="123 Main St"):
    branch = Branch(name=name, address=address)
    db_session.add(branch)
    db_session.commit()
    db_session.refresh(branch)
    return branch


def create_account_type(
    db_session,
    name="Checking",
    interest_rate=0.01,
    min_balance_required=0.0,
):
    account_type = AccountType(
        name=name,
        interest_rate=interest_rate,
        min_balance_required=min_balance_required,
    )
    db_session.add(account_type)
    db_session.commit()
    db_session.refresh(account_type)
    return account_type


def create_customer(
    db_session,
    name="Test Customer",
    phone_number="01100000000",
    address="123 Main St",
    birthday=date(1990, 1, 1),
    national_id="12345678901234",
    profession="Engineer",
):
    if isinstance(birthday, str):
        birthday = date.fromisoformat(birthday)
    customer = Customer(
        name=name,
        phone_number=phone_number,
        address=address,
        birthday=birthday,
        national_id=national_id,
        profession=profession,
    )
    db_session.add(customer)
    db_session.commit()
    db_session.refresh(customer)
    return customer


def create_account(
    db_session,
    customer_id,
    branch_id,
    type_id,
    balance=100.0,
):
    account = Account(
        customer_id=customer_id,
        branch_id=branch_id,
        type_id=type_id,
        balance=balance,
    )
    db_session.add(account)
    db_session.commit()
    db_session.refresh(account)
    return account


def create_loan_type(
    db_session,
    name="Personal",
    interest_rate=0.1,
    is_secured=False,
    duration_in_months=12,
):
    loan_type = LoanType(
        name=name,
        interest_rate=interest_rate,
        is_secured=is_secured,
        duration_in_months=duration_in_months,
    )
    db_session.add(loan_type)
    db_session.commit()
    db_session.refresh(loan_type)
    return loan_type


def create_loan(
    db_session,
    customer_id,
    loan_type_id,
    principal_amount=1000.0,
    current_balance=1000.0,
    origination_date=date(2024, 1, 1),
    maturity_date=date(2025, 1, 1),
    status="Active",
):
    if isinstance(origination_date, str):
        origination_date = date.fromisoformat(origination_date)
    if isinstance(maturity_date, str):
        maturity_date = date.fromisoformat(maturity_date)
    loan = Loan(
        CustomerID=customer_id,
        LoanTypeID=loan_type_id,
        PrincipalAmount=principal_amount,
        CurrentBalance=current_balance,
        OriginationDate=origination_date,
        MaturityDate=maturity_date,
        Status=status,
    )
    db_session.add(loan)
    db_session.commit()
    db_session.refresh(loan)
    return loan


def create_admin(
    db_session,
    name="Admin User",
    username="admin",
    password="password123",
    email="admin@example.com",
    address="Admin Address",
    phone_number="01111111111",
):
    admin = Admin(
        name=name,
        username=username,
        password=password,
        email=email,
        address=address,
        phone_number=phone_number,
    )
    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)
    return admin
