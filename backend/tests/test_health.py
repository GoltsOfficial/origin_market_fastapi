def test_root(client):
    res = client.get("/")
    assert res.status_code == 200
    body = res.json()
    assert "message" in body
    assert "Origin Market" in body["message"] or "docs" in body


def test_docs_available(client):
    assert client.get("/docs").status_code == 200
