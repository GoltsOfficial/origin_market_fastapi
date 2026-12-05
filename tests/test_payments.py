"""Webhook оплаты."""

from tests.mixins import OrderMixin


class TestPayments(OrderMixin):
    def test_webhook_unknown_payment(self, client):
        res = client.post(
            "/payments/webhook",
            json={"object": {"id": "pay_unknown", "status": "succeeded"}},
        )
        assert res.status_code == 200
        assert res.json()["ok"] is True

    def test_webhook_no_id(self, client):
        res = client.post("/payments/webhook", json={"object": {}})
        assert res.status_code == 200

    def test_webhook_succeeds_order(self, client, db, user):
        p = self.make_product(db, quantity=10)
        order = self.make_order(
            db,
            user,
            product=p,
            qty=2,
            status="pending",
            delivery_status="awaiting",
            yookassa_payment_id="pay_test_1",
        )
        res = client.post(
            "/payments/webhook",
            json={"object": {"id": "pay_test_1", "status": "succeeded"}},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "succeeded"
        db.refresh(order)
        assert order.status == "succeeded"
        db.refresh(p)
        assert p.quantity == 8

    def test_webhook_cancel(self, client, db, user):
        order = self.make_order(
            db,
            user,
            status="pending",
            yookassa_payment_id="pay_cancel",
        )
        res = client.post(
            "/payments/webhook",
            json={"object": {"id": "pay_cancel", "status": "canceled"}},
        )
        assert res.status_code == 200
        db.refresh(order)
        assert order.status == "canceled"
