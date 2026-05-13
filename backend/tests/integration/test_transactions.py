from backend.tests.conftest import create_account, create_account_type, create_branch, create_customer


def test_transfer_invalid_payload_attribute(client, db_session):
    customer = create_customer(
        db_session,
        phone_number="04444444444",
        national_id="44444444444444",
    )
    branch = create_branch(db_session)
    account_type = create_account_type(db_session, name="Money Market")

    sender = create_account(db_session, customer.customer_id, branch.branch_id, account_type.type_id, 500.0)
    receiver = create_account(
        db_session,
        customer.customer_id,
        branch.branch_id,
        account_type.type_id,
        100.0,
    )

    payload = {
        "senderId": sender.account_id,
        "receiverId": receiver.account_id,
        "amount": 50.0,
        "status": "accepted",
    }
    resp = client.post("/transactions/transfer", json=payload)

    assert resp.status_code == 500
    assert "sender_account_id" in resp.json()["detail"]
