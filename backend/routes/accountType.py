from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Customer, Branch, AccountType, Account
from ..schemas import AccountCreate

accountTypeRouter = APIRouter(tags=["AccountTypes"])


@accountTypeRouter.get("", status_code=status.HTTP_200_OK)
def list_account_types(
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        all_account_types = db.query(AccountType).all()

        if not all_account_types:
            raise HTTPException(status_code=404, detail="Account not found")

        def _serialize(account_type):
            return {
                "typeId": getattr(account_type, "type_id", None),
                "name": getattr(account_type, "name", None),
                "interestRate": float(account_type.interest_rate)
                if getattr(account_type, "interest_rate", None) is not None
                else None,
                "minBalanceRequired": float(account_type.min_balance_required)
                if getattr(account_type, "min_balance_required", None) is not None
                else None,
            }

        return (
            [_serialize(account_type) for account_type in all_account_types]
            if all_account_types is not None
            else {"message": "No customers in the bank"}
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))