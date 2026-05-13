from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Account, Transactions, TransactionStatus
from ..schemas import TransactionCreate

transactionRouter = APIRouter(tags=["Transaction"])


@transactionRouter.get("/getalltransactions", status_code=status.HTTP_200_OK)
def get_all_transactions(
    db: Session = Depends(get_db), current_user: str = Depends(get_current_user)
):
    try:
        all_transactions = db.query(Transactions).all()

        if not all_transactions:
            raise HTTPException(status_code=404, detail="transactions not found")

        def _serialize(transactions):
            return {
                "account_id": getattr(transactions, "account_id", None),
                "customer_id": getattr(transactions, "customer_id", None),
                "branch_id": getattr(transactions, "branch_id", None),
                "type_id": getattr(transactions, "type_id", None),
                "balance": getattr(transactions, "balance", None),
            }

        return (
            [_serialize(transaction) for transaction in all_transactions]
            if all_transactions is not None
            else {"message": "No transactions in the bank"}
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@transactionRouter.post("/transfer", status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        sender_account = (
            db.query(Account)
            .filter(Account.account_id == payload.sender_account_id)
            .first()
        )

        receiver_account = (
            db.query(Account)
            .filter(Account.account_id == payload.receiver_account_id)
            .first()
        )

        if sender_account is None:
            raise HTTPException(status_code=404, detail="Sender account not found")
        if receiver_account is None:
            raise HTTPException(status_code=404, detail="Receiver account not found")

        if sender_account.balance < payload.amount:
            raise HTTPException(
                status_code=400, detail="Insufficient funds in sender's account"
            )

        # STEP 2: The Balance Transfer
        # sender_account.balance = sender_account.balance - payload.amount
        # receiver_account.balance = receiver_account.balance + payload.amount

        # STEP 3: Record the Transaction
        new_transaction = Transactions(
            sender_id=payload.senderId,
            receiver_id=payload.receiverId,
            amount=payload.amount,
            status=TransactionStatus.accepted,
        )

        # STEP 4: The Atomic Commit
        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)

        return {
            "message": "Transfer successful",
            "sender_new_balance": 0.00,
            "receiver_new_balance": 0.00,
            "amount_transferred": payload.amount,
        }

    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
