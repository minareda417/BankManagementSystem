from backend.tests.conftest import create_account_type


def test_e2e_customer_account_flow(client, db_session):
    branch_resp = client.post(
        "/branches/addnewbranch",
        json={"name": "E2E Branch", "address": "321 E2E Road"},
    )
    assert branch_resp.status_code == 201
    branch_id = branch_resp.json()["branch_id"]

    customer_resp = client.post(
        "/customers/addnewcustomer",
        json={
            "name": "E2E Customer",
            "phoneNumber": "08888888888",
            "address": "321 E2E Road",
            "birthday": "1992-02-02",
            "nationalId": "88888888888888",
            "profession": "Analyst",
        },
    )
    assert customer_resp.status_code == 201
    customer_id = customer_resp.json()["customer_id"]

    account_type = create_account_type(db_session, name="E2E Checking")

    account_resp = client.post(
        "/accounts/addaccount",
        json={
            "customerId": customer_id,
            "branch_Id": branch_id,
            "typeId": account_type.type_id,
            "balance": 500.0,
        },
    )
    assert account_resp.status_code == 201
    account_id = account_resp.json()["account_id"]

    info_resp = client.get(f"/accounts/getaccountinfo/{account_id}")
    assert info_resp.status_code == 200
    assert info_resp.json()["balance"] == 500.0

    list_resp = client.get(f"/accounts/getcustomeraccountsinfo/{customer_id}")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    delete_account_resp = client.delete(f"/accounts/deleteaccount/{account_id}")
    assert delete_account_resp.status_code == 200

    delete_customer_resp = client.delete(f"/customers/deletecustomer/{customer_id}")
    assert delete_customer_resp.status_code == 200

    delete_branch_resp = client.delete(f"/branches/deletebranch/{branch_id}")
    assert delete_branch_resp.status_code == 200
