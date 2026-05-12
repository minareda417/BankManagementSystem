from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Customer, Branch, AccountType, Account
from ..schemas import AccountCreate

accountRouter = APIRouter(tags=["Account"])


@accountRouter.get("/{id}/info", status_code=status.HTTP_200_OK)
def get_account_info(
    id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        account = db.query(Account).filter(Account.account_id == id).first()

        if not account:
            raise HTTPException(status_code=404, detail="Account not found")

        return {
            "account_id": account.account_id,
            "customer_id": account.customer_id,
            "branch_id": account.branch_id,
            "type_id": account.type_id,
            "balance": float(account.balance) if account.balance is not None else 0.00,
        }
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@accountRouter.post("/add", status_code=status.HTTP_201_CREATED)
def create_account(
    payload: AccountCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        customer = (
            db.query(Customer)
            .filter(Customer.customer_id == payload.customerId)
            .first()
        )
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer ID {payload.customerId} not found",
            )

        branch = db.query(Branch).filter(Branch.branch_id == payload.branch_Id).first()
        if not branch:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Branch ID {payload.branch_Id} not found",
            )

        account_type = (
            db.query(AccountType).filter(AccountType.type_id == payload.typeId).first()
        )
        if not account_type:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Account Type ID {payload.typeId} not found",
            )

        new_account = Account(
            customer_id=payload.customerId,
            branch_id=payload.branch_Id,
            type_id=payload.typeId,
            balance=payload.balance,
        )

        db.add(new_account)
        db.commit()
        db.refresh(new_account)

        return {
            "account_id": new_account.account_id,
            "customer_id": new_account.customer_id,
            "branch_id": new_account.branch_id,
            "type_id": new_account.type_id,
            "balance": float(new_account.balance),
        }

    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@accountRouter.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_account(
    id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        account = db.query(Account).filter(Account.account_id == id).first()

        if not account:
            raise HTTPException(status_code=404, detail="Account {id} not found")

        db.delete(account)
        db.commit

        return {"message": f"Account {id} Deleted Successfully."}

    except HTTPException as e:
        raise e
    except HTTPException as e:
        raise HTTPException(status_code=500, detail=str(e))
