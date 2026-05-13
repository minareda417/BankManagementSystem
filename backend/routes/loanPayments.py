from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import LoanPayments

loanPaymentsRouter = APIRouter(tags=["LoanPayments"])


@loanPaymentsRouter.get("/getloanpayments/{loan_id}", status_code=status.HTTP_200_OK)
def get_account_info(
    loan_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        loan_payments = (
            db.query(LoanPayments).filter(LoanPayments.LoanID == loan_id).all()
        )

        if not loan_payments:
            raise HTTPException(status_code=404, detail="Loan Payments not found")

        def _serialize(loanType):
            return {
                "PaymentID": getattr(loanType, "PaymentID", None),
                "LoanID": getattr(loanType, "LoanID", None),
                "PaymentDate": getattr(loanType, "PaymentDate", None),
                "TotalAmountPaid": getattr(loanType, "TotalAmountPaid", None),
                "PrincipalPortion": getattr(loanType, "PrincipalPortion", None),
                "InterestPortion": getattr(loanType, "InterestPortion", None),
                "LateFeeAssessed": getattr(loanType, "LateFeeAssessed", None),
            }

        return (
            [_serialize(loanType) for loanType in loan_payments]
            if loan_payments is not None
            else {"message": "No loan payments in the bank"}
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
