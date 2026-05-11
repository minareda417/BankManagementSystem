from pydantic import BaseModel, EmailStr
from datetime import aware,date, datetime
from typing import List, Optional, Literal
from datetime import date
from enum import Enum

class Login(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    user_id: int
    name: str
    email: EmailStr
    address: str

class BranchCreate(BaseModel):
    name: str
    address: str

class CustomerCreate(BaseModel):
    name: str
    phone_number: str
    address: str
    birthday: date
    national_id: str
    profession: str

class AccountTypeCreate(BaseModel):
    name: str
    interest_rate: float
    min_balance_required: float

class AccountCreate(BaseModel):
    customer_id: int
    branch_id: int
    type_id: int
    balance: float

class TransactionCreate(BaseModel):
    sender_id: int
    receiver_id: int
    transaction_time: Optional[datetime] = None
    amount: float
    status: Literal['accepted', 'rejected', 'pending']

class LoanTypeCreate(BaseModel):
    name: str
    interest_rate: float
    is_secured: bool
    duration_in_months = int

class LoanCreate(BaseModel):
    customer_id: int
    loan_type_id: int
    principal_payment: float
    current_balance: float
    origination_date: date
    maturity_date: date
    status: Literal['Active', 'Closed', 'Defaulted', 'In Collections'] = 'Active'

class LoanPaymentCreate(BaseModel):
    loan_id: int
    payment_date: Optional[datetime] = None
    total_amount_paid: float
    principal_portion: float
    interest_portion: float
    late_fee_assessed: float