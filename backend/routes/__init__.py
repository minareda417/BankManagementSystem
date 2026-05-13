from fastapi import APIRouter

from .account import accountRouter
from .admin import adminRouter
from .branch import branchRouter
from .customer import customerRouter
from .loan import loanRouter
from .transaction import transactionRouter
from .accountType import accountTypeRouter
from .loanType import loanTypeRouter
from .loanPayments import loanPaymentsRouter

# Create a master router
api_router = APIRouter()

# Attach all sub-routers to the master router
api_router.include_router(accountRouter, prefix="/accounts", tags=["Accounts"])
api_router.include_router(
    accountTypeRouter, prefix="/account-types", tags=["AccountTypes"]
)
api_router.include_router(adminRouter, prefix="/admin", tags=["Admin"])
api_router.include_router(branchRouter, prefix="/branches", tags=["Branches"])
api_router.include_router(customerRouter, prefix="/customers", tags=["Customers"])
api_router.include_router(loanRouter, prefix="/loans", tags=["Loans"])
api_router.include_router(loanTypeRouter, prefix="/loan-types", tags=["LoanTypes"])
api_router.include_router(
    loanPaymentsRouter, prefix="/loan-payments", tags=["LoanPayments"]
)
api_router.include_router(
    transactionRouter, prefix="/transactions", tags=["Transactions"]
)
