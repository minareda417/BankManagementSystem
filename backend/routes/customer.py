from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Customer
from ..schemas import CustomerCreate

customerRouter = APIRouter(prefix='/customers', tags=['Customer'])

@customerRouter.get('/getallcustomersinfo', status_code=status.HTTP_200_OK)
def get_all_customers_info(db: Session = Depends(get_db)):
    try:
        customers = db.query(Customer).all()
        def _serialize(customer):
            return {
                "customer_id": getattr(customer, "customer_id", None),
                "name": getattr(customer, "name", None),
                "phone_number": getattr(customer, "phone_number", None),
                "address": getattr(customer, "address", None),
                "birthday": customer.birthday.isoformat() if getattr(customer, "birthday", None) else None,
                "national_id": getattr(customer, "national_id", None),
                "profession": getattr(customer, "profession", None),
            }
        return [_serialize(customer) for customer in customers] if customers is not None else {'message': 'No customers in the bank'}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@customerRouter.get(f'/get{id}info', status_code=status.HTTP_200_OK)
def get_customer_info(id: int, db: Session = Depends(get_db)):
    try:
        customer = db.query(Customer).select().where(Customer.customer_id == id)
        return {
                "customer_id": getattr(customer, "customer_id", None),
                "name": getattr(customer, "name", None),
                "phone_number": getattr(customer, "phone_number", None),
                "address": getattr(customer, "address", None),
                "birthday": customer.birthday.isoformat() if getattr(customer, "birthday", None) else None,
                "national_id": getattr(customer, "national_id", None),
                "profession": getattr(customer, "profession", None),
            } if customer is not None else {'message': 'No customer with that id'}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@customerRouter.post(f'/addnewcustomer', status_code=status.HTTP_201_CREATED)
def add_new_customer(payload: CustomerCreate, db: Session = Depends(get_db)):
    try:
        customer = Customer(
            name = payload.name,
            phone_number = payload.phoneNumber,
            address = payload.address,
            birthday = payload.birthday,
            national_id = payload.nationalId,
            profession = payload.profession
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
        msg = str(e)
        raise HTTPException(status_code=400, detail=msg)

@customerRouter.delete(f'/delete{id}customer', status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(id: int, db: Session = Depends(get_db)):
    try:
        customer = db.query(Customer).filter(Customer.customer_id == id).first()
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        db.delete(customer)
        db.commit()
        return {'message': 'Customer {id} deleted'}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    

# may be updated based on update handling, for now we assume that any unpdated filed will have the value of None in the payload
@customerRouter.put(f'/updateaccount{id}', status_code=status.HTTP_200_OK)
def update_customer(payload: CustomerCreate, db: Session = Depends(get_db)):
    try:
        customer = db.query(Customer).filter(Customer.customer_id == id).first()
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
        raise HTTPException(status_code=500, detail = str(e))



