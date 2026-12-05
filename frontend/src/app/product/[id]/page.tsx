"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, type Product, formatPrice } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";

export default function ProductPage() {
  const params = useParams();
  const id = Number(params.id);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useStore();
  const toast = useToast();

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setProduct(await api.product(id));
      } catch (e) {
        toast(e instanceof Error ? e.message : "\u041d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, toast]);

  if (loading) return <p className="muted">\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430\u2026</p>;
  if (!product) {
    return (
      <div>
        <p>\u0422\u043e\u0432\u0430\u0440 \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d</p>
        <Link href="/">\u041d\u0430\u0437\u0430\u0434</Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 720, margin: "0 auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div className="product-img" style={{ minHeight: 220 }}>
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} />
          ) : (
            <span className="muted">\u041d\u0435\u0442 \u0444\u043e\u0442\u043e</span>
          )}
        </div>
        <div>
          <h1 style={{ fontSize: 22, marginBottom: 8 }}>{product.name}</h1>
          <p className="muted" style={{ marginBottom: 12 }}>
            {product.description || "\u0411\u0435\u0437 \u043e\u043f\u0438\u0441\u0430\u043d\u0438\u044f"}
          </p>
          <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
            {formatPrice(product.final_price)}
            {product.discount_percent > 0 && (
              <span className="badge" style={{ marginLeft: 8 }}>
                -{product.discount_percent}%
              </span>
            )}
          </div>
          <button
            className="btn btn-primary"
            type="button"
            disabled={product.quantity <= 0}
            onClick={() => {
              addToCart(product);
              toast("\u0414\u043e\u0431\u0430\u0432\u043b\u0435\u043d\u043e \u0432 \u043a\u043e\u0440\u0437\u0438\u043d\u0443", "success");
            }}
          >
            {product.quantity > 0 ? "\u0412 \u043a\u043e\u0440\u0437\u0438\u043d\u0443" : "\u041d\u0435\u0442 \u0432 \u043d\u0430\u043b\u0438\u0447\u0438\u0438"}
          </button>
        </div>
      </div>
    </div>
  );
}
