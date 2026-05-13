from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from ..models import Loan
from ..schemas import *
from ..db import get_db

loanRouter = APIRouter(tags=["Loan"])


@loanRouter.get("/getallloans", status_code=status.HTTP_200_OK)
def get_all_loans(
    db: Session = Depends(get_db), current_user: str = Depends(get_current_user)
):
    try:
        all_loans = db.query(Loan).all()

        if not all_loans:
            raise HTTPException(status_code=404, detail="loans not found")

        def _serialize(loan):
            return {
                "loan_id": getattr(loan, "LoanID", None),
                "customer_id": getattr(loan, "CustomerID", None),
                "loan_type_id": getattr(loan, "LoanTypeID", None),
                "principal_amount": getattr(loan, "PrincipalAmount", None),
                "current_balance": getattr(loan, "CurrentBalance", None),
                "origination_date": getattr(loan, "OriginationDate", None),
                "maturity_date": getattr(loan, "MaturityDate", None),
                "status": getattr(loan, "Status", None),
            }

        return [_serialize(loan) for loan in all_loans]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@loanRouter.get("/{id}", status_code=status.HTTP_200_OK)
def get_customer_loans(
    id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        loans = db.query(Loan).filter(Loan.CustomerID == id).all()

        def _serialize(loan: Loan) -> dict:
            return {
                "loan_id": loan.LoanID,
                "loan_type_id": loan.LoanTypeID,
                "principal_amount": (
                    float(loan.PrincipalAmount)
                    if loan.PrincipalAmount is not None
                    else None
                ),
                "current_balance": (
                    float(loan.CurrentBalance)
                    if loan.CurrentBalance is not None
                    else None
                ),
                "origination_date": (
                    loan.OriginationDate.isoformat() if loan.OriginationDate else None
                ),
                "maturity_date": (
                    loan.MaturityDate.isoformat() if loan.MaturityDate else None
                ),
                "status": loan.Status,
                "loan_type_name": (
                    loan.loan_type.name if getattr(loan, "loan_type", None) else None
                ),
            }

        return [_serialize(l) for l in loans]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@loanRouter.post("/addnewloan", status_code=status.HTTP_200_OK)
def add_new_loan(
    payload: LoanCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        new_loan = Loan(
            CustomerID=payload.customerId,
            LoanTypeID=payload.loanTypeId,
            PrincipalAmount=payload.principalPayment,
            CurrentBalance=payload.currentBalance,
            OriginationDate=payload.originationDate,
            MaturityDate=payload.maturityDate,
            Status="Active",
        )

        db.add(new_loan)
        db.commit()
        db.refresh(new_loan)

        return {
            "customerId": new_loan.CustomerID,
            "loanTypeId": new_loan.LoanTypeID,
            "principalPayment": new_loan.PrincipalAmount,
            "currentBalance": new_loan.CurrentBalance,
            "originationDate": new_loan.OriginationDate,
            "maturityDate": new_loan.MaturityDate,
            "status": "Active",
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
