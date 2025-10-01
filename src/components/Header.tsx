"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function Header() {
  const { token, logout } = useAuth();

  return (
    <header className="w-full border-b border-black/10 dark:border-white/15 bg-background sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-semibold text-lg tracking-tight" aria-label="CLEVIO BOT Home">
          CLEVIO BOT
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/" className="px-3 py-2 text-sm hover:opacity-80">Home</Link>
          {token ? (
            <>
              <Link href="/dashboard" className="px-3 py-2 text-sm hover:opacity-80">Dashboard</Link>
              <button onClick={logout} className="px-3 py-2 text-sm hover:opacity-80" aria-label="Keluar">Keluar</button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-sm hover:opacity-80">Masuk</Link>
              <Link href="/register" className="px-3 py-2 text-sm hover:opacity-80">Daftar</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
