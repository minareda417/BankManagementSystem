from pydantic import BaseModel, EmailStr
from datetime import date, datetime
from typing import List, Optional, Literal
from datetime import date
from enum import Enum


class Login(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    userId: int
    name: str
    email: EmailStr
    address: str


class BranchCreate(BaseModel):
    name: str
    address: str


class BranchUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None


class CustomerCreate(BaseModel):
    name: str
    phoneNumber: str
    address: str
    birthday: date
    nationalId: str
    profession: str


class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    phoneNumber: Optional[str] = None
    address: Optional[str] = None
    birthday: Optional[date] = None
    nationalId: Optional[str] = None
    profession: Optional[str] = None


class AccountTypeCreate(BaseModel):
    name: str
    interestRate: float
    minBalanceRequired: float


class AccountCreate(BaseModel):
    customerId: int
    branchId: int
    typeId: int
    balance: float


class TransactionCreate(BaseModel):
    senderId: int
    receiverId: int
    transactionTime: Optional[datetime] = None
    amount: float
    status: Optional[Literal["accepted", "rejected", "pending"]] = "pending"


class LoanTypeCreate(BaseModel):
    name: str
    interestRate: float
    isSecured: bool
    durationInMonths: int


class LoanCreate(BaseModel):
    customerId: int
    loanTypeId: int
    principalAmount: float
    currentBalance: float
    originationDate: date
    maturityDate: date
    status: Literal["Active", "Closed", "Defaulted", "In Collections"] = "Active"


class LoanPaymentCreate(BaseModel):
    paymentDate: Optional[datetime] = None
    totalAmountPaid: float
    principalPortion: float
    interestPortion: float
    lateFeeAssessed: float
