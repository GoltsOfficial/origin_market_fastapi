"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, type Product, type User } from "./api";

export type CartItem = {
  product_id: number;
  name: string;
  price: number;
  qty: number;
};

type Store = {
  token: string | null;
  user: User | null;
  cart: CartItem[];
  loadingUser: boolean;
  setToken: (t: string | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
  addToCart: (p: Product, qty?: number) => void;
  setQty: (productId: number, qty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("token");
    const c = localStorage.getItem("cart");
    if (t) setTokenState(t);
    if (c) {
      try {
        setCart(JSON.parse(c));
      } catch {
        /* ignore */
      }
    }
    setLoadingUser(false);
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const setToken = useCallback((t: string | null) => {
    setTokenState(t);
    if (t) localStorage.setItem("token", t);
    else localStorage.removeItem("token");
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null);
      return;
    }
    try {
      setUser(await api.me(token));
    } catch {
      setToken(null);
      setUser(null);
    }
  }, [token, setToken]);

  useEffect(() => {
    if (token) void refreshUser();
    else setUser(null);
  }, [token, refreshUser]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, [setToken]);

  const addToCart = useCallback((p: Product, qty = 1) => {
    setCart((prev) => {
      const i = prev.find((x) => x.product_id === p.id);
      if (i)
        return prev.map((x) =>
          x.product_id === p.id ? { ...x, qty: x.qty + qty } : x
        );
      return [
        ...prev,
        { product_id: p.id, name: p.name, price: p.final_price, qty },
      ];
    });
  }, []);

  const setQty = useCallback((productId: number, qty: number) => {
    setCart((prev) =>
      prev
        .map((x) => (x.product_id === productId ? { ...x, qty } : x))
        .filter((x) => x.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((x) => x.product_id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((s, i) => s + i.price * i.qty, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      cart,
      loadingUser,
      setToken,
      refreshUser,
      logout,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotal,
    }),
    [
      token,
      user,
      cart,
      loadingUser,
      setToken,
      refreshUser,
      logout,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotal,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside provider");
  return v;
}
