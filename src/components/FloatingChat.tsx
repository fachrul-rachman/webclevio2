"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChatMessage, ChatRequest } from "@/types/chat";
import { useAuth } from "@/contexts/AuthContext";
import MessageBubble from "./MessageBubble";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const { email } = useAuth();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const firstFocusableRef = useRef<HTMLInputElement | null>(null);
  const lastFocusableRef = useRef<HTMLButtonElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  const openPanel = useCallback(() => setOpen(true), []);
  const closePanel = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = () => openPanel();
    window.addEventListener("open-chat", onOpen as EventListener);
    return () => window.removeEventListener("open-chat", onOpen as EventListener);
  }, [openPanel]);

  useEffect(() => {
    if (open) {
      setTimeout(() => firstFocusableRef.current?.focus(), 0);
    } else {
      setError(null);
      setMessage("");
      toggleBtnRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closePanel();
      }
      if (e.key === "Tab" && panelRef.current) {
        const first = firstFocusableRef.current;
        const last = lastFocusableRef.current;
        if (!first || !last) return;
        const active = document.activeElement;
        if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closePanel]);

  const canSubmit = useMemo(() => {
    const emailOk = typeof email === 'string' && /.+@.+\..+/.test(email.trim());
    const msgOk = message.trim().length > 2;
    return emailOk && msgOk && !loading;
  }, [email, message, loading]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!canSubmit) return;
    const now = Date.now();
    const userMsg: ChatMessage = {
      id: uid(),
      role: "user",
      content: message.trim(),
      timestamp: now,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const payload: ChatRequest = { email: (email ?? '').trim(), message: message.trim() };
    try {
      const res = await fetch(
        "https://n8n-new.chiefaiofficer.id/webhook/chatLangchain",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed with status ${res.status}`);
      }

      // Try to parse JSON; fallback to text
      let content = "";
      const clone = res.clone();
      try {
        const data = await res.json();
        content = typeof data === "string" ? data : JSON.stringify(data, null, 2);
      } catch {
        content = await clone.text();
      }

      const assistantMsg: ChatMessage = {
        id: uid(),
        role: "assistant",
        content: content || "(Tidak ada balasan)",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setMessage("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div aria-live="polite" aria-atomic className="fixed bottom-4 right-4 z-50">
      {/* Toggle Button */}
      <button
        ref={toggleBtnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-full shadow-lg bg-foreground text-background w-12 h-12 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-foreground"
        aria-label={open ? "Tutup chat" : "Buka chat"}
        aria-expanded={open}
        aria-controls="floating-chat-panel"
      >
        {open ? (
          <span aria-hidden className="text-xl">×</span>
        ) : (
          <span aria-hidden className="text-lg">💬</span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div
          id="floating-chat-panel"
          ref={panelRef}
          role="dialog"
          aria-label="Kotak dialog chat AI"
          aria-modal="true"
          className="mt-3 w-[92vw] max-w-sm rounded-2xl border border-black/10 dark:border-white/10 bg-background shadow-xl overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
            <h2 className="text-sm font-medium">Chat dengan CLEVIO BOT</h2>
            <button
              type="button"
              onClick={closePanel}
              className="rounded-md px-2 py-1 text-sm hover:bg-black/5 dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              aria-label="Tutup"
            >
              Tutup
            </button>
          </div>

          {/* Messages */}
          <div
            className="max-h-72 overflow-y-auto flex flex-col gap-2 px-4 py-3"
            role="list"
            aria-label="Riwayat percakapan"
          >
            {messages.length === 0 ? (
              <p className="text-sm opacity-70">Mulai percakapan dengan mengirim pesan.</p>
            ) : (
              messages.map((m) => <MessageBubble key={m.id} message={m} />)
            )}
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="px-4 pb-4 pt-2 grid gap-2" noValidate>
            <div className="text-xs opacity-70">Terkait akun: <span className="font-medium">{email ?? 'tidak diketahui'}</span></div>
            <label className="grid gap-1">
              <span className="text-xs">Pesan</span>
              <textarea
                required
                aria-label="Pesan"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                placeholder="Tulis apa yang Anda butuhkan..."
              />
            </label>
            {!email && (
              <div role="alert" className="text-sm rounded-md border border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-900/20 dark:text-amber-200 dark:border-amber-700 px-3 py-2">
                Anda belum login. <a className="underline" href="/login">Masuk</a> untuk mengirim pesan.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="text-sm rounded-md border border-red-300 bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-200 dark:border-red-700 px-3 py-2"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="mt-1 inline-flex items-center justify-center rounded-md bg-foreground text-background px-3 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-foreground"
              aria-label={loading ? "Mengirim..." : "Kirim pesan"}
              ref={lastFocusableRef}
            >
              {loading ? "Mengirim..." : "Kirim"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
