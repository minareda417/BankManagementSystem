from backend.middleware.validateJWT import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status  # type: ignore
from sqlalchemy.orm import Session  # type: ignore
from ..db import get_db
from ..models import Customer
from ..schemas import CustomerCreate, CustomerUpdate

customerRouter = APIRouter(tags=["Customer"])


@customerRouter.get("/getallcustomersinfo", status_code=status.HTTP_200_OK)
def get_all_customers_info(
    db: Session = Depends(get_db), current_user: str = Depends(get_current_user)
):
    try:
        customers = db.query(Customer).all()

        def _serialize(customer):
            return {
                "customer_id": getattr(customer, "customer_id", None),
                "name": getattr(customer, "name", None),
                "phone_number": getattr(customer, "phone_number", None),
                "address": getattr(customer, "address", None),
                "birthday": (
                    customer.birthday.isoformat()
                    if getattr(customer, "birthday", None)
                    else None
                ),
                "national_id": getattr(customer, "national_id", None),
                "profession": getattr(customer, "profession", None),
            }

        return (
            [_serialize(customer) for customer in customers]
            if customers is not None
            else {"message": "No customers in the bank"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@customerRouter.get("/getcustomerinfo/{customer_id}", status_code=status.HTTP_200_OK)
def get_customer_info(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        customer = (
            db.query(Customer).filter(Customer.customer_id == customer_id).first()
        )
        return (
            {
                "customer_id": getattr(customer, "customer_id", None),
                "name": getattr(customer, "name", None),
                "phone_number": getattr(customer, "phone_number", None),
                "address": getattr(customer, "address", None),
                "birthday": (
                    customer.birthday.isoformat()
                    if getattr(customer, "birthday", None)
                    else None
                ),
                "national_id": getattr(customer, "national_id", None),
                "profession": getattr(customer, "profession", None),
            }
            if customer is not None
            else {"message": "No customer with that id"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@customerRouter.post("/addnewcustomer", status_code=status.HTTP_201_CREATED)
def add_new_customer(
    payload: CustomerCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        customer = Customer(
            name=payload.name,
            phone_number=payload.phoneNumber,
            address=payload.address,
            birthday=payload.birthday,
            national_id=payload.nationalId,
            profession=payload.profession,
        )
        db.add(customer)
        db.commit()
        db.refresh(customer)
        return {
            "customer_id": customer.customer_id,
            "name": customer.name,
            "phone_number": customer.phone_number,
            "address": customer.address,
            "birthday": customer.birthday.isoformat() if customer.birthday else None,
            "national_id": customer.national_id,
            "profession": customer.profession,
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@customerRouter.delete("/deletecustomer/{customer_id}", status_code=status.HTTP_200_OK)
def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        customer = (
            db.query(Customer).filter(Customer.customer_id == customer_id).first()
        )
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        db.delete(customer)
        db.commit()
        return {"message": f"Customer {customer_id} deleted"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@customerRouter.put("/updatecustomer/{customer_id}", status_code=status.HTTP_200_OK)
def update_customer(
    payload: CustomerUpdate,
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        customer = (
            db.query(Customer).filter(Customer.customer_id == customer_id).first()
        )
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        if getattr(payload, "name", None) is not None:
            customer.name = payload.name
        if getattr(payload, "phoneNumber", None) is not None:
            customer.phone_number = payload.phoneNumber
        if getattr(payload, "address", None) is not None:
            customer.address = payload.address
        if getattr(payload, "birthday", None) is not None:
            customer.birthday = payload.birthday
        if getattr(payload, "nationalId", None) is not None:
            customer.national_id = payload.nationalId
        if getattr(payload, "profession", None) is not None:
            customer.profession = payload.profession
        db.commit()
        db.refresh(customer)
        return {
            "customer_id": customer.customer_id,
            "name": customer.name,
            "phone_number": customer.phone_number,
            "address": customer.address,
            "birthday": customer.birthday.isoformat() if customer.birthday else None,
            "national_id": customer.national_id,
            "profession": customer.profession,
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
