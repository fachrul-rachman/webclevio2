"use client";

import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = /.+@.+\..+/.test(email.trim()) && password.length >= 3 && !loading;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!canSubmit) return;
    setLoading(true);
    try {
      const url = `/auth/register?email=${encodeURIComponent(email.trim())}&password=${encodeURIComponent(password)}`;
      const res = await apiFetch(url, { method: "POST" });
      if (!res.ok) throw new Error(`Registrasi gagal (${res.status})`);

      // After registration, some backends auto-login or return token; try to extract token like login
      let token = "";
      const clone = res.clone();
      try {
        const data = await res.json();
        if (typeof data === "string") token = data;
        else if (typeof data?.token === "string") token = data.token;
        else if (typeof data?.access_token === "string") token = data.access_token;
      } catch {
        token = await clone.text();
      }
      token = token.trim();

      if (token) {
        login({ email: email.trim(), token });
        router.push("/dashboard");
      } else {
        // If no token returned, redirect user to login
        router.push("/login");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold">Daftar</h1>
      <form onSubmit={onSubmit} className="mt-6 grid gap-3" noValidate>
        <label className="grid gap-1">
          <span className="text-sm">Email</span>
          <input
            type="email"
            required
            aria-label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            placeholder="nama@contoh.com"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm">Kata sandi</span>
          <input
            type="password"
            required
            aria-label="Kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            placeholder="••••••••"
          />
        </label>
        {error && (
          <div role="alert" className="text-sm rounded-md border border-red-300 bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-200 dark:border-red-700 px-3 py-2">
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-1 inline-flex items-center justify-center rounded-md bg-foreground text-background px-3 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-foreground"
        >
          {loading ? "Memproses..." : "Daftar"}
        </button>
      </form>
      <p className="mt-4 text-sm">Sudah punya akun? <a className="underline" href="/login">Masuk</a></p>
    </section>
  );
}

