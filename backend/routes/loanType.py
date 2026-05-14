from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import LoanType

loanTypeRouter = APIRouter(tags=["LoanTypes"])


@loanTypeRouter.get("", status_code=status.HTTP_200_OK)
def list_loan_types(
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        all_loan_types = db.query(LoanType).all()

        if not all_loan_types:
            raise HTTPException(status_code=404, detail="Loan not found")

        def _serialize(loan_type):
            return {
                "loanTypeId": getattr(loan_type, "loan_type_id", None),
                "name": getattr(loan_type, "name", None),
                "interestRate": float(loan_type.interest_rate)
                if getattr(loan_type, "interest_rate", None) is not None
                else None,
                "isSecured": getattr(loan_type, "is_secured", None),
                "durationInMonths": getattr(loan_type, "duration_in_months", None),
            }

        return (
            [_serialize(loan_type) for loan_type in all_loan_types]
            if all_loan_types is not None
            else {"message": "No loans in the bank"}
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
