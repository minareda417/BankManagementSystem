from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import LoanPayments

loanPaymentsRouter = APIRouter(tags=["LoanPayments"])


@loanPaymentsRouter.get("/{loan_id}/payments", status_code=status.HTTP_200_OK)
def list_loan_payments(
    loan_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        loan_payments = (
            db.query(LoanPayments).filter(LoanPayments.LoanID == loan_id).all()
        )

        if not loan_payments:
            return []

        def _serialize(payment):
            return {
                "paymentId": getattr(payment, "PaymentID", None),
                "loanId": getattr(payment, "LoanID", None),
                "paymentDate": getattr(payment, "PaymentDate", None),
                "totalAmountPaid": float(payment.TotalAmountPaid)
                if getattr(payment, "TotalAmountPaid", None) is not None
                else None,
                "principalPortion": float(payment.PrincipalPortion)
                if getattr(payment, "PrincipalPortion", None) is not None
                else None,
                "interestPortion": float(payment.InterestPortion)
                if getattr(payment, "InterestPortion", None) is not None
                else None,
                "lateFeeAssessed": float(payment.LateFeeAssessed)
                if getattr(payment, "LateFeeAssessed", None) is not None
                else None,
            }

        return (
            [_serialize(payment) for payment in loan_payments]
            if loan_payments is not None
            else {"message": "No loan payments in the bank"}
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
