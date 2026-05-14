from backend.tests.conftest import create_customer, create_loan, create_loan_type


def test_get_customer_loans(client, db_session):
    customer = create_customer(
        db_session,
        phone_number="05555555555",
        national_id="55555555555555",
    )
    loan_type = create_loan_type(db_session)
    create_loan(db_session, customer.customer_id, loan_type.loan_type_id)

    resp = client.get(f"/api/v1/loans/customers/{customer.customer_id}")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 1
    assert data[0]["loanTypeId"] == loan_type.loan_type_id


def test_get_customer_loans_empty(client, db_session):
    customer = create_customer(
        db_session,
        phone_number="06666666666",
        national_id="66666666666666",
    )

    resp = client.get(f"/api/v1/loans/customers/{customer.customer_id}")
    assert resp.status_code == 200
    assert resp.json() == []
