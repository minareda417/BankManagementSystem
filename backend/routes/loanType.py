from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import LoanType

loanTypeRouter = APIRouter(tags=["LoanTypes"])


@loanTypeRouter.get("/getallloantypesinfo", status_code=status.HTTP_200_OK)
def get_account_info(
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        all_loan_types = db.query(LoanType).all()

        if not all_loan_types:
            raise HTTPException(status_code=404, detail="Loan not found")

        def _serialize(loanType):
            return {
                "loan_type_id": getattr(loanType, "loan_type_id", None),
                "name": getattr(loanType, "name", None),
                "interest_rate": getattr(loanType, "interest_rate", None),
                "is_secured": getattr(loanType, "is_secured", None),
                "duration_in_months": getattr(loanType, "duration_in_months", None),
            }

        return (
            [_serialize(loanType) for loanType in all_loan_types]
            if all_loan_types is not None
            else {"message": "No loans in the bank"}
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
