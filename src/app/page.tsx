"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
  const { token } = useAuth();

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
      <div className="grid gap-8 sm:gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            Bangun Agent AI dengan UI Sederhana
          </h1>
          <p className="mt-4 text-base sm:text-lg text-black/70 dark:text-white/70">
            CLEVIO BOT membantu siapa pun membuat Agent AI tanpa ribet.
            Fokus pada ide, bukan teknis.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              href={token ? "/dashboard" : "/login"}
              className="inline-flex items-center justify-center rounded-lg bg-foreground text-background px-5 py-3 font-medium hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-foreground"
              aria-label="Mulai Buat Agent"
            >
              Mulai Buat Agent
            </Link>
          </div>
        </div>
        <ul className="grid gap-4" aria-label="Tiga manfaat utama">
          <li className="rounded-xl border border-black/10 dark:border-white/10 p-4">
            <p className="font-semibold">Mudah Digunakan</p>
            <p className="text-sm text-black/70 dark:text-white/70">
              UI intuitif, cocok untuk pemula.
            </p>
          </li>
          <li className="rounded-xl border border-black/10 dark:border-white/10 p-4">
            <p className="font-semibold">Cepat & Responsif</p>
            <p className="text-sm text-black/70 dark:text-white/70">
              Mobile‑first dengan performa modern.
            </p>
          </li>
          <li className="rounded-xl border border-black/10 dark:border-white/10 p-4">
            <p className="font-semibold">Aksesibel</p>
            <p className="text-sm text-black/70 dark:text-white/70">
              Navigasi keyboard dan fokus jelas.
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}
