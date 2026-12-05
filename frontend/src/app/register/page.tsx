"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/Toast";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const toast = useToast();
  const router = useRouter();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.register({ email, username, password });
      toast("Аккаунт создан, войдите", "success");
      router.push("/login");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Ошибка", "error");
    }
  }

  return (
    <div className="card" style={{ maxWidth: 400, margin: "40px auto" }}>
      <h2 style={{ textAlign: "center", marginBottom: 24 }}>Регистрация</h2>
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label className="muted" style={{ fontSize: 13 }}>
          Email
          <input className="input" type="email" style={{ marginTop: 6 }} value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="muted" style={{ fontSize: 13 }}>
          Username
          <input className="input" style={{ marginTop: 6 }} value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} />
        </label>
        <label className="muted" style={{ fontSize: 13 }}>
          Пароль
          <input className="input" type="password" style={{ marginTop: 6 }} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </label>
        <button className="btn btn-primary btn-block" type="submit">Создать аккаунт</button>
      </form>
      <p className="muted" style={{ textAlign: "center", marginTop: 18, fontSize: 13 }}>
        Уже есть аккаунт? <Link href="/login" style={{ color: "var(--orange-dark)" }}>Войти</Link>
      </p>
    </div>
  );
}
