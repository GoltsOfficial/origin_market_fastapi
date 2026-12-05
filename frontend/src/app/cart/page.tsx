"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, formatPrice } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";

export default function CartPage() {
  const { cart, setQty, removeFromCart, clearCart, cartTotal, token } =
    useStore();
  const [address, setAddress] = useState("");
  const [paying, setPaying] = useState(false);
  const toast = useToast();
  const router = useRouter();

  async function pay() {
    if (!token) {
      toast("\u0412\u043e\u0439\u0434\u0438\u0442\u0435, \u0447\u0442\u043e\u0431\u044b \u043e\u0444\u043e\u0440\u043c\u0438\u0442\u044c \u0437\u0430\u043a\u0430\u0437", "error");
      router.push("/login");
      return;
    }
    if (cart.length === 0) return;
    setPaying(true);
    try {
      const res = await api.pay(
        {
          items: cart.map((c) => ({ product_id: c.product_id, qty: c.qty })),
          shipping_address: address || undefined,
        },
        token
      );
      if (res.confirmation_url) {
        window.location.href = res.confirmation_url;
        return;
      }
      toast(res.message || "\u0417\u0430\u043a\u0430\u0437 \u0441\u043e\u0437\u0434\u0430\u043d", "success");
      clearCart();
      router.push("/");
    } catch (e) {
      toast(e instanceof Error ? e.message : "\u041e\u0448\u0438\u0431\u043a\u0430 \u043e\u043f\u043b\u0430\u0442\u044b", "error");
    } finally {
      setPaying(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: 40 }}>
        <p className="muted">\u041a\u043e\u0440\u0437\u0438\u043d\u0430 \u043f\u0443\u0441\u0442\u0430</p>
        <Link
          href="/"
          className="btn btn-primary"
          style={{ marginTop: 16, display: "inline-block" }}
        >
          \u0412 \u043a\u0430\u0442\u0430\u043b\u043e\u0433
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 20 }}>\u041a\u043e\u0440\u0437\u0438\u043d\u0430</h2>
      {cart.map((item) => (
        <div
          key={item.product_id}
          className="card"
          style={{
            display: "flex",
            gap: 16,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <div style={{ flex: 1 }}>
            <strong>{item.name}</strong>
            <div className="muted" style={{ fontSize: 13 }}>
              {formatPrice(item.price)} \u00d7 {item.qty}
            </div>
          </div>
          <input
            className="input"
            type="number"
            min={1}
            value={item.qty}
            onChange={(e) =>
              setQty(item.product_id, Math.max(1, Number(e.target.value) || 1))
            }
            style={{ width: 72 }}
          />
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => removeFromCart(item.product_id)}
          >
            \u0423\u0434\u0430\u043b\u0438\u0442\u044c
          </button>
        </div>
      ))}
      <div className="card" style={{ marginTop: 16 }}>
        <label className="muted" style={{ fontSize: 13 }}>
          \u0410\u0434\u0440\u0435\u0441 \u0434\u043e\u0441\u0442\u0430\u0432\u043a\u0438
          <input
            className="input"
            style={{ marginTop: 6 }}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="\u0413\u043e\u0440\u043e\u0434, \u0443\u043b\u0438\u0446\u0430, \u0434\u043e\u043c"
          />
        </label>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 16,
          }}
        >
          <strong>\u0418\u0442\u043e\u0433\u043e: {formatPrice(cartTotal)}</strong>
          <button
            className="btn btn-primary"
            type="button"
            disabled={paying}
            onClick={pay}
          >
            {paying ? "\u041e\u0444\u043e\u0440\u043c\u043b\u0435\u043d\u0438\u0435\u2026" : "\u041e\u043f\u043b\u0430\u0442\u0438\u0442\u044c"}
          </button>
        </div>
      </div>
    </div>
  );
}
