"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type Category, type Product, formatPrice } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<number | "">("");
  const { addToCart } = useStore();
  const toast = useToast();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cats, prods] = await Promise.all([
          api.categories(),
          api.products({
            q: q || undefined,
            category_id: cat === "" ? undefined : cat,
          }),
        ]);
        if (!cancelled) {
          setCategories(cats);
          setProducts(prods);
        }
      } catch (e) {
        if (!cancelled)
          toast(e instanceof Error ? e.message : "\u041e\u0448\u0438\u0431\u043a\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0438", "error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q, cat, toast]);

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <input
          className="input"
          placeholder="\u041f\u043e\u0438\u0441\u043a\u2026"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ maxWidth: 280 }}
        />
        <select
          className="input"
          value={cat}
          onChange={(e) => setCat(e.target.value ? Number(e.target.value) : "")}
          style={{ maxWidth: 220 }}
        >
          <option value="">\u0412\u0441\u0435 \u043a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u0438</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="muted">\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430\u2026</p>
      ) : products.length === 0 ? (
        <p className="muted">\u0422\u043e\u0432\u0430\u0440\u044b \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u044b</p>
      ) : (
        <div className="grid-products">
          {products.map((p) => (
            <div key={p.id} className="card product-card">
              <Link
                href={`/product/${p.id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className="product-img">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt={p.name} />
                  ) : (
                    <span className="muted">\u041d\u0435\u0442 \u0444\u043e\u0442\u043e</span>
                  )}
                </div>
                <h3 style={{ fontSize: 15, margin: "10px 0 4px" }}>{p.name}</h3>
              </Link>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong>{formatPrice(p.final_price)}</strong>
                {p.discount_percent > 0 && (
                  <span className="badge">-{p.discount_percent}%</span>
                )}
              </div>
              <button
                className="btn btn-primary btn-block"
                style={{ marginTop: 10 }}
                type="button"
                disabled={p.quantity <= 0}
                onClick={() => {
                  addToCart(p);
                  toast("\u0414\u043e\u0431\u0430\u0432\u043b\u0435\u043d\u043e \u0432 \u043a\u043e\u0440\u0437\u0438\u043d\u0443", "success");
                }}
              >
                {p.quantity > 0 ? "\u0412 \u043a\u043e\u0440\u0437\u0438\u043d\u0443" : "\u041d\u0435\u0442 \u0432 \u043d\u0430\u043b\u0438\u0447\u0438\u0438"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
