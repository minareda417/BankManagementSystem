from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Customer, Branch, AccountType, Account
from ..schemas import AccountCreate

accountTypeRouter = APIRouter(tags=["AccountTypes"])
@accountTypeRouter.get("/getallaccounttypesinfo", status_code=status.HTTP_200_OK)
def get_account_info(
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        all_account_types = db.query(AccountType).all()

        if not all_account_types:
            raise HTTPException(status_code=404, detail="Account not found")

        def _serialize(accountType):
            return {
                "type_id": getattr(accountType, "type_id", None),
                "name": getattr(accountType, "name", None),
                "interest_rate": getattr(accountType, "interest_rate", None),
                "min_balance_required": getattr(accountType, "min_balance_required", None),
            }

        return (
            [_serialize(accountType) for accountType in all_account_types]
            if all_account_types is not None
            else {"message": "No customers in the bank"}
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))