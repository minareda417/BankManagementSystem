from sqlalchemy import Column, Integer, String, Text, Date, DateTime, Numeric, Boolean, Enum, ForeignKey, CheckConstraint
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy.sql import func
import enum

Base = declarative_base()

class TransactionStatus(str, enum.Enum):
    accepted = 'accepted'
    rejected = 'rejected'
    pending = 'pending'

class Branch(Base):
    __tablename__ = 'Branch'

    branch_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False)
    address = Column(Text, nullable=False)

    accounts = relationship("Account", back_populates="branch")

class Customer(Base):
    __tablename__ = 'Customer'

    customer_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False)
    phone_number = Column(String(11), nullable=False, unique=True)
    address = Column(Text, nullable=False)
    birthday = Column(Date, nullable=False)
    national_id = Column(String(14), nullable=False, unique=True)
    profession = Column(String(50))

    accounts = relationship("Account", back_populates="customer", cascade="all, delete-orphan")
    loans = relationship("Loan", back_populates="customer", cascade="all, delete-orphan")

class AccountType(Base):
    __tablename__ = 'AccountType'

    type_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(30), nullable=False, unique=True)
    interest_rate = Column(Numeric(5, 4))
    min_balance_required = Column(Numeric(10, 2))

    accounts = relationship("Account", back_populates="account_type")

class Account(Base):
    __tablename__ = 'Account'

    account_id = Column(Integer, primary_key=True, autoincrement=True)
    customer_id = Column(Integer, ForeignKey('Customer.customer_id', ondelete='CASCADE'), nullable=False)
    branch_id = Column(Integer, ForeignKey('Branch.branch_id', ondelete='SET NULL'))
    type_id = Column(Integer, ForeignKey('AccountType.type_id'), nullable=False)
    balance = Column(Numeric(17, 2), nullable=False, default=0.00)

    customer = relationship("Customer", back_populates="accounts")
    branch = relationship("Branch", back_populates="accounts")
    account_type = relationship("AccountType", back_populates="accounts")
    
    transactions_sent = relationship("Transactions", foreign_keys="[Transactions.sender_id]", back_populates="sender")
    transactions_received = relationship("Transactions", foreign_keys="[Transactions.receiver_id]", back_populates="receiver")

class Transactions(Base):
    __tablename__ = 'Transactions'

    transaction_id = Column(Integer, primary_key=True, autoincrement=True)
    sender_id = Column(Integer, ForeignKey('Account.account_id'), nullable=False)
    receiver_id = Column(Integer, ForeignKey('Account.account_id'), nullable=False)
    transaction_time = Column(DateTime, default=func.now())
    amount = Column(Numeric(17, 2), nullable=False)
    status = Column(Enum(TransactionStatus), nullable=False)

    sender = relationship("Account", foreign_keys=[sender_id], back_populates="transactions_sent")
    receiver = relationship("Account", foreign_keys=[receiver_id], back_populates="transactions_received")

class LoanType(Base):
    __tablename__ = 'LoanType'

    loan_type_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False, unique=True)
    interest_rate = Column(Numeric(5, 4))
    is_secured = Column(Boolean)
    duration_in_months = Column(Integer)

    loans = relationship("Loan", back_populates="loan_type")

class Loan(Base):
    __tablename__ = 'Loan'
    __table_args__ = (
        CheckConstraint(
            "Status IN ('Pending Approval', 'Active', 'Closed', 'Defaulted', 'In Collections')",
            name='chk_loan_status',
        ),
    )

    LoanID = Column(Integer, primary_key=True, autoincrement=True)
    CustomerID = Column(Integer, ForeignKey('Customer.customer_id', ondelete='CASCADE'), nullable=False)
    LoanTypeID = Column(Integer, ForeignKey('LoanType.loan_type_id'), nullable=False)
    PrincipalAmount = Column(Numeric(15, 2), nullable=False)
    CurrentBalance = Column(Numeric(15, 2), nullable=False)
    OriginationDate = Column(Date, nullable=False)
    MaturityDate = Column(Date)
    Status = Column(String(20), default='Active')

    customer = relationship("Customer", back_populates="loans")
    loan_type = relationship("LoanType", back_populates="loans")
    payments = relationship("LoanPayments", back_populates="loan", cascade="all, delete-orphan")

class LoanPayments(Base):
    __tablename__ = 'LoanPayments'

    PaymentID = Column(Integer, primary_key=True, autoincrement=True)
    LoanID = Column(Integer, ForeignKey('Loan.LoanID'), nullable=False)
    PaymentDate = Column(DateTime, default=func.now())
    TotalAmountPaid = Column(Numeric(10, 2), nullable=False)
    PrincipalPortion = Column(Numeric(10, 2), nullable=False)
    InterestPortion = Column(Numeric(10, 2), nullable=False)
    LateFeeAssessed = Column(Numeric(10, 2), default=0.00)

    loan = relationship("Loan", back_populates="payments")

class Admin(Base):
    __tablename__ = 'Admin'

    admin_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False)
    username = Column(String(50), nullable=False, unique=True)
    password = Column(String(50), nullable=False)
    email = Column(String(50), nullable=False)
    address = Column(Text, nullable=False)
    phone_number = Column(String(11), nullable=False, unique=True)