"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { setToken } = useStore();
  const toast = useToast();
  const router = useRouter();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const tok = await api.login({ username, password });
      setToken(tok.access_token);
      toast("Вход выполнен", "success");
      router.push("/");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Ошибка входа", "error");
    }
  }

  return (
    <div className="card" style={{ maxWidth: 400, margin: "40px auto" }}>
      <h2 style={{ textAlign: "center", marginBottom: 24 }}>Вход</h2>
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label className="muted" style={{ fontSize: 13 }}>
          Username
          <input className="input" style={{ marginTop: 6 }} value={username} onChange={(e) => setUsername(e.target.value)} required />
        </label>
        <label className="muted" style={{ fontSize: 13 }}>
          Пароль
          <input className="input" type="password" style={{ marginTop: 6 }} value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button className="btn btn-primary btn-block" type="submit">Войти</button>
      </form>
      <p className="muted" style={{ textAlign: "center", marginTop: 18, fontSize: 13 }}>
        <Link href="/forgot" style={{ color: "var(--orange-dark)" }}>Забыли пароль?</Link>
        {" · "}
        <Link href="/register" style={{ color: "var(--orange-dark)" }}>Регистрация</Link>
      </p>
    </div>
  );
}
