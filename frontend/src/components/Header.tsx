"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";

export function Header() {
  const { user, token, logout, cartCount } = useStore();

  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="logo">
          <span className="logo-mark">DNS</span>
          <span className="logo-text">Market</span>
        </Link>
        <nav className="nav">
          <Link href="/">Каталог</Link>
          <Link href="/cart">
            Корзина{cartCount > 0 ? ` (${cartCount})` : ""}
          </Link>
          {token && user ? (
            <>
              <span className="muted" style={{ fontSize: 13 }}>
                {user.username}
              </span>
              <button className="btn btn-ghost" type="button" onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Вход</Link>
              <Link href="/register" className="btn btn-primary">
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
