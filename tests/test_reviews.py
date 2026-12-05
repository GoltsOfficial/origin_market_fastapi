"""Отзывы."""

from tests.mixins import ReviewMixin


class TestReviews(ReviewMixin):
    def test_list_empty(self, client, db):
        p = self.make_product(db)
        res = client.get(f"/products/{p.id}/reviews")
        assert res.status_code == 200
        assert res.json() == []

    def test_create_requires_purchase(self, client, auth_headers, db):
        p = self.make_product(db)
        res = client.post(
            f"/products/{p.id}/reviews",
            headers=auth_headers,
            json={"rating": 5, "text": "super"},
        )
        assert res.status_code == 403

    def test_create_after_purchase(self, client, auth_headers, db, user):
        p = self.make_product(db)
        self.make_order(db, user, product=p, status="succeeded")
        res = client.post(
            f"/products/{p.id}/reviews",
            headers=auth_headers,
            json={"rating": 4, "text": "норм"},
        )
        assert res.status_code == 201, res.text
        assert res.json()["rating"] == 4
        assert res.json()["username"] == "user1"

    def test_duplicate_review(self, client, auth_headers, db, user):
        p = self.make_product(db)
        self.make_order(db, user, product=p, status="succeeded")
        client.post(
            f"/products/{p.id}/reviews",
            headers=auth_headers,
            json={"rating": 5, "text": "a"},
        )
        res = client.post(
            f"/products/{p.id}/reviews",
            headers=auth_headers,
            json={"rating": 3, "text": "b"},
        )
        assert res.status_code == 409

    def test_admin_can_review_without_purchase(self, client, admin_headers, db):
        p = self.make_product(db)
        res = client.post(
            f"/products/{p.id}/reviews",
            headers=admin_headers,
            json={"rating": 5, "text": "admin"},
        )
        assert res.status_code == 201

    def test_rating_endpoint(self, client, db, user):
        p = self.make_product(db)
        self.make_review(db, user, p, rating=5)
        res = client.get(f"/products/{p.id}/rating")
        assert res.status_code == 200
        assert res.json()["avg_rating"] == 5.0
        assert res.json()["reviews_count"] == 1

    def test_delete_own_review(self, client, auth_headers, db, user):
        p = self.make_product(db)
        r = self.make_review(db, user, p)
        res = client.delete(f"/reviews/{r.id}", headers=auth_headers)
        assert res.status_code == 204

    def test_delete_foreign_forbidden(self, client, auth_headers, db, other_user):
        p = self.make_product(db)
        r = self.make_review(db, other_user, p)
        res = client.delete(f"/reviews/{r.id}", headers=auth_headers)
        assert res.status_code == 403

    def test_admin_update_review(self, client, admin_headers, db, user):
        p = self.make_product(db)
        r = self.make_review(db, user, p, rating=3, is_published=1)
        res = client.patch(
            f"/admin/reviews/{r.id}",
            headers=admin_headers,
            json={"is_published": False, "rating": 2},
        )
        assert res.status_code == 200
        assert res.json()["is_published"] is False
        assert res.json()["rating"] == 2
