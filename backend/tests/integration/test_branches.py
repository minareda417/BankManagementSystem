def test_branch_crud_flow(client):
    create_payload = {"name": "Test Branch", "address": "123 Test Ave"}
    create_resp = client.post("/api/v1/branches", json=create_payload)

    assert create_resp.status_code == 201
    branch_id = create_resp.json()["branchId"]

    get_resp = client.get(f"/api/v1/branches/{branch_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["name"] == "Test Branch"

    update_resp = client.put(
        f"/api/v1/branches/{branch_id}",
        json={"name": "Updated Branch"},
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["name"] == "Updated Branch"

    delete_resp = client.delete(f"/api/v1/branches/{branch_id}")
    assert delete_resp.status_code == 200

    missing_resp = client.get(f"/api/v1/branches/{branch_id}")
    assert missing_resp.status_code == 400


def test_get_all_branches_empty(client):
    resp = client.get("/api/v1/branches")
    assert resp.status_code == 200
    assert resp.json() == []


def test_delete_missing_branch(client):
    resp = client.delete("/api/v1/branches/999999")
    assert resp.status_code == 404
