from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from ..models import Loan
from ..schemas import *
from ..db import get_db

loanRouter = APIRouter(prefix='/loans', tags=['Loan'])

@loanRouter.get('/{id}', status_code=status.HTTP_200_OK)
def get_customer_loans(id: int, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    try:
        loans = db.query(Loan).filter(Loan.CustomerID == id).all()
        def _serialize(loan: Loan) -> dict:
            return {
                "loan_id": loan.LoanID,
                "loan_type_id": loan.LoanTypeID,
                "principal_amount": float(loan.PrincipalAmount) if loan.PrincipalAmount is not None else None,
                "current_balance": float(loan.CurrentBalance) if loan.CurrentBalance is not None else None,
                "origination_date": loan.OriginationDate.isoformat() if loan.OriginationDate else None,
                "maturity_date": loan.MaturityDate.isoformat() if loan.MaturityDate else None,
                "status": loan.Status,
                "loan_type_name": loan.loan_type.name if getattr(loan, "loan_type", None) else None,
            }
        return [_serialize(l) for l in loans]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))