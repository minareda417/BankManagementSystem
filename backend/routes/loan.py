from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from ..models import Loan, LoanPayments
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
                "origination_date": (
                    loan.OriginationDate.isoformat()
                    if getattr(loan, "OriginationDate", None)
                    else None
                ),
                "maturity_date": (
                    loan.MaturityDate.isoformat()
                    if getattr(loan, "MaturityDate", None)
                    else None
                ),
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
            Status="Pending Approval",
        )

        db.add(new_loan)
        db.commit()
        db.refresh(new_loan)

        return {
            "loan_id": new_loan.LoanID,
            "customerId": new_loan.CustomerID,
            "loanTypeId": new_loan.LoanTypeID,
            "principalPayment": new_loan.PrincipalAmount,
            "currentBalance": new_loan.CurrentBalance,
            "originationDate": (
                new_loan.OriginationDate.isoformat()
                if new_loan.OriginationDate
                else None
            ),
            "maturityDate": (
                new_loan.MaturityDate.isoformat() if new_loan.MaturityDate else None
            ),
            "status": "Pending Approval",
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@loanRouter.post("/approve/{loan_id}", status_code=status.HTTP_200_OK)
def approve_loan(
    loan_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        loan = db.query(Loan).filter(Loan.LoanID == loan_id).first()
        if not loan:
            raise HTTPException(status_code=404, detail="Loan not found")

        loan.Status = "Active"
        db.commit()
        db.refresh(loan)

        return {
            "loan_id": loan.LoanID,
            "status": loan.Status,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@loanRouter.post("/reject/{loan_id}", status_code=status.HTTP_200_OK)
def reject_loan(
    loan_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        loan = db.query(Loan).filter(Loan.LoanID == loan_id).first()
        if not loan:
            raise HTTPException(status_code=404, detail="Loan not found")

        db.delete(loan)
        db.commit()

        return {"message": f"Loan {loan_id} rejected and removed"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@loanRouter.post("/payments/{loan_id}", status_code=status.HTTP_201_CREATED)
def record_loan_payment(
    loan_id: int,
    payload: LoanPaymentCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        loan = db.query(Loan).filter(Loan.LoanID == loan_id).first()
        if not loan:
            raise HTTPException(status_code=404, detail="Loan not found")

        payment = LoanPayments(
            LoanID=loan_id,
            PaymentDate=payload.paymentDate,
            TotalAmountPaid=payload.totalAmountPaid,
            PrincipalPortion=payload.principalPortion,
            InterestPortion=payload.interestPortion,
            LateFeeAssessed=payload.lateFeeAssessed,
        )

        new_balance = float(loan.CurrentBalance) - float(payload.principalPortion)
        loan.CurrentBalance = max(new_balance, 0.0)
        if loan.CurrentBalance == 0:
            loan.Status = "Closed"

        db.add(payment)
        db.commit()
        db.refresh(payment)

        return {
            "payment_id": payment.PaymentID,
            "loan_id": payment.LoanID,
            "current_balance": float(loan.CurrentBalance),
            "status": loan.Status,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@loanRouter.put("/status/{loan_id}", status_code=status.HTTP_200_OK)
def update_loan_status(
    loan_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        new_status = payload.get("status")
        if not new_status:
            raise HTTPException(status_code=400, detail="Missing status")

        loan = db.query(Loan).filter(Loan.LoanID == loan_id).first()
        if not loan:
            raise HTTPException(status_code=404, detail="Loan not found")

        loan.Status = new_status
        db.commit()
        db.refresh(loan)

        return {
            "loan_id": loan.LoanID,
            "status": loan.Status,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
