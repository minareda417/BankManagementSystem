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
                "transaction_id": getattr(transactions, "transaction_id", None),
                "sender_id": getattr(transactions, "sender_id", None),
                "receiver_id": getattr(transactions, "receiver_id", None),
                "transaction_time": getattr(transactions, "transaction_time", None),
                "amount": getattr(transactions, "amount", None),
                "status": getattr(transactions, "status", None),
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


from pydantic import BaseModel


class TransactionReject(BaseModel):
    reason: str = ""


@transactionRouter.post("/{transaction_id}/approve", status_code=status.HTTP_200_OK)
def approve_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        transaction = (
            db.query(Transactions)
            .filter(Transactions.transaction_id == transaction_id)
            .first()
        )
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")

        if transaction.status != TransactionStatus.pending:
            raise HTTPException(
                status_code=400, detail="Only pending transactions can be approved"
            )

        sender_account = (
            db.query(Account)
            .filter(Account.account_id == transaction.sender_id)
            .first()
        )
        receiver_account = (
            db.query(Account)
            .filter(Account.account_id == transaction.receiver_id)
            .first()
        )

        if not sender_account or not receiver_account:
            raise HTTPException(
                status_code=404, detail="Sender or receiver account not found"
            )

        if sender_account.balance < transaction.amount:
            raise HTTPException(
                status_code=400, detail="Insufficient funds in sender's account"
            )

        # Process the balance transfer
        # sender_account.balance -= transaction.amount
        # receiver_account.balance += transaction.amount
        transaction.status = TransactionStatus.accepted

        db.commit()
        return {"message": "Transaction approved successfully"}

    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@transactionRouter.post("/{transaction_id}/reject", status_code=status.HTTP_200_OK)
def reject_transaction(
    transaction_id: int,
    payload: TransactionReject,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        transaction = (
            db.query(Transactions)
            .filter(Transactions.transaction_id == transaction_id)
            .first()
        )
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")

        if transaction.status != TransactionStatus.pending:
            raise HTTPException(
                status_code=400, detail="Only pending transactions can be rejected"
            )

        transaction.status = TransactionStatus.rejected
        if hasattr(transaction, "rejection_reason"):
            transaction.rejection_reason = payload.reason

        db.commit()
        return {"message": "Transaction rejected successfully"}

    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@transactionRouter.post("/transfer", status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        sender_account = (
            db.query(Account).filter(Account.account_id == payload.senderId).first()
        )

        receiver_account = (
            db.query(Account).filter(Account.account_id == payload.receiverId).first()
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
            status=TransactionStatus.pending,
        )

        # STEP 4: The Atomic Commit
        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)

        return {
            "message": "Transaction initiated",
            "transaction_id": new_transaction.transaction_id,
            "sender_new_balance": sender_account.balance,
            "receiver_new_balance": receiver_account.balance,
            "amount_transferred": payload.amount,
        }

    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
