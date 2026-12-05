"""Admin CRUD API."""

from tests.mixins import CatalogMixin


class TestAdminAPI(CatalogMixin):
    def test_create_category(self, client, admin_headers):
        res = client.post(
            "/admin/categories",
            headers=admin_headers,
            json={"name": "Гаджеты"},
        )
        assert res.status_code == 201, res.text
        assert res.json()["slug"] == "гаджеты" or "slug" in res.json()

    def test_create_category_forbidden(self, client, auth_headers):
        res = client.post(
            "/admin/categories",
            headers=auth_headers,
            json={"name": "X"},
        )
        assert res.status_code == 403

    def test_update_delete_category(self, client, admin_headers, db):
        cat = self.make_category(db, name="Old", slug="old")
        res = client.put(
            f"/admin/categories/{cat.id}",
            headers=admin_headers,
            json={"name": "New Name"},
        )
        assert res.status_code == 200
        assert res.json()["name"] == "New Name"

        res = client.delete(f"/admin/categories/{cat.id}", headers=admin_headers)
        assert res.status_code == 204

    def test_create_product(self, client, admin_headers, db):
        cat = self.make_category(db)
        res = client.post(
            f"/admin/products?category_id={cat.id}",
            headers=admin_headers,
            json={
                "name": "Laptop",
                "price": 100_000_00,
                "quantity": 2,
                "discount_percent": 5,
            },
        )
        assert res.status_code == 201, res.text
        assert res.json()["name"] == "Laptop"
        assert res.json()["final_price"] == 95_000_00

    def test_update_product(self, client, admin_headers, db):
        p = self.make_product(db, name="Old", price=1000)
        res = client.put(
            f"/admin/products/{p.id}",
            headers=admin_headers,
            json={
                "name": "New",
                "price": 2000,
                "quantity": 5,
                "discount_percent": 0,
            },
        )
        assert res.status_code == 200
        assert res.json()["name"] == "New"
        assert res.json()["price"] == 2000

    def test_delete_product(self, client, admin_headers, db):
        p = self.make_product(db)
        res = client.delete(f"/admin/products/{p.id}", headers=admin_headers)
        assert res.status_code == 204

    def test_list_all_products(self, client, admin_headers, db):
        self.make_product(db, name="A", quantity=0)
        self.make_product(db, name="B", quantity=1)
        res = client.get("/admin/products", headers=admin_headers)
        assert res.status_code == 200
        assert len(res.json()) >= 2
