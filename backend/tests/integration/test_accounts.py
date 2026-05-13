from backend.tests.conftest import create_account_type, create_branch, create_customer


def test_account_crud_flow(client, db_session):
    customer = create_customer(
        db_session,
        phone_number="01111111111",
        national_id="11111111111111",
    )
    branch = create_branch(db_session)
    account_type = create_account_type(db_session)

    payload = {
        "customerId": customer.customer_id,
        "branch_Id": branch.branch_id,
        "typeId": account_type.type_id,
        "balance": 250.0,
    }
    create_resp = client.post("/accounts/addaccount", json=payload)
    assert create_resp.status_code == 201
    account_id = create_resp.json()["account_id"]

    get_resp = client.get(f"/accounts/getaccountinfo/{account_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["balance"] == 250.0

    list_resp = client.get(f"/accounts/getcustomeraccountsinfo/{customer.customer_id}")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    delete_resp = client.delete(f"/accounts/deleteaccount/{account_id}")
    assert delete_resp.status_code == 200


def test_add_account_missing_customer(client, db_session):
    branch = create_branch(db_session)
    account_type = create_account_type(db_session)

    payload = {
        "customerId": 9999,
        "branch_Id": branch.branch_id,
        "typeId": account_type.type_id,
        "balance": 100.0,
    }
    resp = client.post("/accounts/addaccount", json=payload)
    assert resp.status_code == 404


def test_add_account_missing_branch(client, db_session):
    customer = create_customer(
        db_session,
        phone_number="02222222222",
        national_id="22222222222222",
    )
    account_type = create_account_type(db_session, name="Savings")

    payload = {
        "customerId": customer.customer_id,
        "branch_Id": 9999,
        "typeId": account_type.type_id,
        "balance": 100.0,
    }
    resp = client.post("/accounts/addaccount", json=payload)
    assert resp.status_code == 404


def test_add_account_missing_type(client, db_session):
    customer = create_customer(
        db_session,
        phone_number="03333333333",
        national_id="33333333333333",
    )
    branch = create_branch(db_session)

    payload = {
        "customerId": customer.customer_id,
        "branch_Id": branch.branch_id,
        "typeId": 9999,
        "balance": 100.0,
    }
    resp = client.post("/accounts/addaccount", json=payload)
    assert resp.status_code == 404


def test_delete_missing_account(client):
    resp = client.delete("/accounts/deleteaccount/999999")
    assert resp.status_code == 404
