"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";

type ExecRecord = {
  id?: string;
  input?: unknown; // from DB: jsonb
  output?: unknown; // from DB: jsonb
  response?: string; // some APIs may return this in list
  created_at?: string;
};

export default function AgentTryPage() {
  const params = useParams<{ id: string }>();
  const agentId = params?.id as string;
  const { token } = useAuth();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ExecRecord[]>([]);
  const [lastResponse, setLastResponse] = useState<string>("");

  useEffect(() => {
    const run = async () => {
      if (!token || !agentId) return;
      try {
        const res = await apiFetch(`/agents/${agentId}/executions`, { method: "GET" }, token);
        if (res.ok) {
        const data = await res.json();
        const list: ExecRecord[] = Array.isArray(data) ? data : (data?.items ?? []);
        setHistory(list);
        }
      } catch {}
    };
    run();
  }, [agentId, token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !agentId || !input.trim()) return;
    setLoading(true);
    setError(null);
    setLastResponse("");
    try {
      const res = await apiFetch(`/agents/${agentId}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim(), parameters: { max_steps: 5 }, session_id: "web-try" }),
      }, token);
      if (!res.ok) throw new Error(`Gagal eksekusi (${res.status})`);
      const data = await res.json();
      const response = typeof data?.response === "string" ? data.response : JSON.stringify(data, null, 2);
      setLastResponse(response);
      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-xl font-semibold">Coba Agent</h1>
      <p className="text-xs opacity-70">ID: {agentId}</p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={4} className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm" placeholder="Tulis prompt untuk agent..." />
        <button type="submit" disabled={loading || input.trim().length === 0} className="self-start px-3 py-1.5 text-sm rounded-md bg-foreground text-background disabled:opacity-50">{loading ? "Memproses..." : "Kirim"}</button>
      </form>
      {error && <div role="alert" className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</div>}
      {lastResponse && (
        <div className="mt-4">
          <h2 className="text-sm font-medium">Balasan Terakhir</h2>
          <pre className="mt-2 text-xs whitespace-pre-wrap rounded-md border border-black/10 dark:border-white/10 p-3">{lastResponse}</pre>
        </div>
      )}
      <div className="mt-6">
        <h2 className="text-sm font-medium">Riwayat Eksekusi</h2>
        {history.length === 0 ? (
          <p className="text-sm opacity-70 mt-2">Belum ada riwayat.</p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {history.map((h, idx) => (
              <li key={h.id ?? idx} className="rounded-md border border-black/10 dark:border-white/10 p-3">
                <p className="text-xs opacity-80">{h.created_at ?? ""}</p>
                {typeof h.input !== 'undefined' && (
                  <p className="mt-1 text-sm">
                    <span className="opacity-60">Input:</span>{" "}
                    {typeof h.input === 'string' ? h.input : JSON.stringify(h.input)}
                  </p>
                )}
                {h.response ? (
                  <details className="mt-1">
                    <summary className="text-sm cursor-pointer">Lihat respons</summary>
                    <pre className="mt-2 text-xs whitespace-pre-wrap">{h.response}</pre>
                  </details>
                ) : typeof h.output !== 'undefined' ? (
                  <details className="mt-1">
                    <summary className="text-sm cursor-pointer">Lihat output</summary>
                    <pre className="mt-2 text-xs whitespace-pre-wrap">{typeof h.output === 'string' ? h.output : JSON.stringify(h.output, null, 2)}</pre>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
