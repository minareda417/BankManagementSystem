def test_customer_crud_flow(client):
    payload = {
        "name": "Test Customer",
        "phoneNumber": "01234567890",
        "address": "123 Test Ave",
        "birthday": "1990-01-01",
        "nationalId": "12345678901234",
        "profession": "Engineer",
    }
    create_resp = client.post("/customers/addnewcustomer", json=payload)
    assert create_resp.status_code == 201
    customer_id = create_resp.json()["customer_id"]

    get_resp = client.get(f"/customers/getcustomerinfo/{customer_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["name"] == "Test Customer"

    update_resp = client.put(
        f"/customers/updatecustomer/{customer_id}",
        json={"profession": "Scientist"},
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["profession"] == "Scientist"

    delete_resp = client.delete(f"/customers/deletecustomer/{customer_id}")
    assert delete_resp.status_code == 200

    missing_resp = client.get(f"/customers/getcustomerinfo/{customer_id}")
    assert missing_resp.status_code == 200
    assert missing_resp.json()["message"] == "No customer with that id"


def test_get_all_customers_empty(client):
    resp = client.get("/customers/getallcustomersinfo")
    assert resp.status_code == 200
    assert resp.json() == []


def test_delete_missing_customer(client):
    resp = client.delete("/customers/deletecustomer/999999")
    assert resp.status_code == 500
