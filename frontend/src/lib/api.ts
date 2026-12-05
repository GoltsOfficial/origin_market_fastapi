const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type Category = { id: number; name: string; slug: string };
export type Product = {
  id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image_url: string;
  discount_percent: number;
  final_price: number;
  avg_rating: number;
  reviews_count: number;
};
export type User = {
  id: number;
  email: string;
  username: string;
  role: string;
  created_at: string;
};
export type Order = {
  id: number;
  user_id: number;
  total_amount: number;
  status: string;
  delivery_status: string;
  shipping_address: string;
  tracking_number: string;
  delivery_comment: string;
  yookassa_payment_id: string | null;
  created_at: string;
  items: {
    id: number;
    product_id: number | null;
    product_name: string;
    unit_price: number;
    quantity: number;
    discount_percent: number;
  }[];
};
export type Review = {
  id: number;
  product_id: number;
  user_id: number;
  username: string;
  rating: number;
  text: string;
  is_published: boolean;
  created_at: string;
};

function authHeaders(token?: string | null): HeadersInit {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, opts);
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const j = await res.json();
      detail = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail ?? j);
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  categories: () => request<Category[]>("/categories"),
  products: (params?: { q?: string; category_id?: number }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.category_id) sp.set("category_id", String(params.category_id));
    const qs = sp.toString();
    return request<Product[]>(`/products${qs ? `?${qs}` : ""}`);
  },
  productsByCategory: (slug: string) =>
    request<Product[]>(`/categories/${slug}/products`),
  product: (id: number) => request<Product>(`/products/${id}`),
  reviews: (productId: number) =>
    request<Review[]>(`/products/${productId}/reviews`),
  createReview: (productId: number, body: { rating: number; text: string }, token: string) =>
    request<Review>(`/products/${productId}/reviews`, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(body),
    }),
  register: (body: { email: string; username: string; password: string }) =>
    request<User>("/auth/register", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    }),
  login: (body: { username: string; password: string }) =>
    request<{ access_token: string; token_type: string }>("/auth/login", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    }),
  me: (token: string) =>
    request<User>("/auth/me", { headers: authHeaders(token) }),
  forgotPassword: (email: string) =>
    request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ email }),
    }),
  resetPassword: (body: {
    token: string;
    new_password: string;
    password_confirm: string;
  }) =>
    request<{ message: string }>("/auth/reset-password", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    }),
  pay: (
    body: { items: { product_id: number; qty: number }[]; shipping_address?: string },
    token: string
  ) =>
    request<{
      message: string;
      total: number;
      order_id?: number;
      confirmation_url?: string;
    }>("/cart/pay", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(body),
    }),
  orders: (token: string) =>
    request<Order[]>("/cart/orders", { headers: authHeaders(token) }),
  order: (id: number, token: string) =>
    request<Order>(`/cart/orders/${id}`, { headers: authHeaders(token) }),
  adminCategories: {
    create: (name: string, token: string) =>
      request<Category>("/admin/categories", {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify({ name }),
      }),
    delete: (id: number, token: string) =>
      request<void>(`/admin/categories/${id}`, {
        method: "DELETE",
        headers: authHeaders(token),
      }),
  },
  adminProducts: {
    list: (token: string) =>
      request<Product[]>("/admin/products", { headers: authHeaders(token) }),
    create: (
      categoryId: number,
      body: {
        name: string;
        price: number;
        quantity: number;
        discount_percent?: number;
        description?: string;
      },
      token: string
    ) =>
      request<Product>(`/admin/products?category_id=${categoryId}`, {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify(body),
      }),
    delete: (id: number, token: string) =>
      request<void>(`/admin/products/${id}`, {
        method: "DELETE",
        headers: authHeaders(token),
      }),
  },
};

export function formatPrice(kopecks: number): string {
  return (
    (kopecks / 100).toLocaleString("ru-RU", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " ₽"
  );
}
