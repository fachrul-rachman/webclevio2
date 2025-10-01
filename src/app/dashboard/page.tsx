"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import Modal from "@/components/Modal";
import ToolIcon from "@/components/ToolIcon";

type Agent = {
  id: string;
  name?: string;
  status?: string;
  tools?: string[];
};

type Tool = { id: string; name?: string };

export default function DashboardPage() {
  const { email, token, logout } = useAuth();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tools, setTools] = useState<Tool[]>([]);

  // Modals state
  const [editing, setEditing] = useState<Agent | null>(null);
  const [connecting, setConnecting] = useState<Agent | null>(null);
  const [addingKnowledge, setAddingKnowledge] = useState<Agent | null>(null);

  useEffect(() => {
    const run = async () => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch("/agents/", { method: "GET" }, token);
        if (!res.ok) throw new Error(`Gagal memuat agen (${res.status})`);
        const data = await res.json();
        const list: Agent[] = Array.isArray(data) ? data : (data?.items ?? []);
        setAgents(list);

        const rt = await apiFetch("/tools", { method: "GET" }, token);
        if (rt.ok) {
          const tdata = await rt.json();
          const tlist: Tool[] = Array.isArray(tdata) ? tdata : (tdata?.items ?? []);
          setTools(tlist);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [token]);

  const toolMap = useMemo(() => {
    const m = new Map<string, Tool>();
    for (const t of tools) m.set(t.id, t);
    return m;
  }, [tools]);

  if (!token || !email) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-bold">Butuh autentikasi</h1>
        <p className="mt-2">Silakan <Link className="underline" href="/login">masuk</Link> untuk mengakses dashboard.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="text-sm">Masuk sebagai <span className="font-medium">{email}</span> <button onClick={logout} className="ml-2 underline">Keluar</button></div>
      </div>
      <div className="mt-8 grid gap-4">
        <div className="rounded-xl border border-black/10 dark:border-white/10 p-4">
          <h2 className="font-semibold">Daftar Agent</h2>
          {loading ? (
            <p className="text-sm opacity-70 mt-2">Memuat...</p>
          ) : error ? (
            <p className="text-sm text-red-600 dark:text-red-300 mt-2">{error}</p>
          ) : agents.length === 0 ? (
            <p className="text-sm opacity-70 mt-2">Belum ada agent.</p>
          ) : (
            <ul className="mt-2 grid gap-3" aria-label="Daftar agent">
              {agents.map((a) => (
                <li key={a.id} className="rounded-md border border-black/10 dark:border-white/10 p-4 grid gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{a.name ?? a.id}</p>
                      <p className="text-xs opacity-60">ID: {a.id}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-md border border-black/10 dark:border-white/10">
                      {a.status ?? "UNKNOWN"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {(a.tools ?? []).map((tid) => {
                      const t = toolMap.get(tid);
                      return <ToolIcon key={tid} nameOrId={t?.name ?? tid} label={t?.name ?? tid} />;
                    })}
                    {(a.tools ?? []).length === 0 && (
                      <span className="text-xs opacity-60">Tidak ada tools</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/dashboard/agents/${a.id}`}
                      target="_blank"
                      className="px-3 py-1.5 text-sm rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      Try
                    </Link>
                    <button
                      onClick={() => setEditing(a)}
                      className="px-3 py-1.5 text-sm rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        if (!confirm("Hapus agent ini?")) return;
                        try {
                          const del = await apiFetch(`/agents/${a.id}`, { method: "DELETE" }, token);
                          if (!del.ok) throw new Error(`Gagal menghapus (${del.status})`);
                          setAgents((prev) => prev.filter((x) => x.id !== a.id));
                        } catch (err) {
                          alert(err instanceof Error ? err.message : "Gagal menghapus");
                        }
                      }}
                      className="px-3 py-1.5 text-sm rounded-md border border-red-300 text-red-700 dark:border-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/10"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setConnecting(a)}
                      className="px-3 py-1.5 text-sm rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      Connect
                    </button>
                    <button
                      onClick={() => setAddingKnowledge(a)}
                      className="px-3 py-1.5 text-sm rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      Add Knowledge
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit Agent">
        {editing && (
          <EditAgentForm
            agent={editing}
            onSaved={(upd) => {
              setAgents((prev) => prev.map((x) => (x.id === upd.id ? { ...x, ...upd } : x)));
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      {/* Connect Modal */}
      <Modal open={!!connecting} onClose={() => setConnecting(null)} title="Connect to WhatsApp">
        <ConnectInfo />
      </Modal>

      {/* Add Knowledge Modal */}
      <Modal open={!!addingKnowledge} onClose={() => setAddingKnowledge(null)} title="Add Knowledge (Upload)">
        <UploadInfo />
      </Modal>
    </section>
  );
}

function EditAgentForm({ agent, onSaved, onCancel }: { agent: Agent; onSaved: (a: Agent) => void; onCancel: () => void }) {
  const { token } = useAuth();
  const [name, setName] = useState(agent.name ?? "");
  const [status, setStatus] = useState(agent.status ?? "ACTIVE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = name.trim().length > 0 && !loading;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !canSubmit) return;
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch(`/agents/${agent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), status }),
      }, token);
      if (!res.ok) throw new Error(`Gagal menyimpan (${res.status})`);
      onSaved({ ...agent, name: name.trim(), status });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3">
      <label className="grid gap-1">
        <span className="text-sm">Nama</span>
        <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm" />
      </label>
      <label className="grid gap-1">
        <span className="text-sm">Status</span>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm">
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      </label>
      {error && <div role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</div>}
      <div className="flex items-center gap-2 justify-end">
        <button type="button" onClick={onCancel} className="px-3 py-1.5 text-sm rounded-md border border-black/10 dark:border-white/10">Batal</button>
        <button type="submit" disabled={!canSubmit} className="px-3 py-1.5 text-sm rounded-md bg-foreground text-background disabled:opacity-50">{loading ? "Menyimpan..." : "Simpan"}</button>
      </div>
    </form>
  );
}

function ConnectInfo() {
  return (
    <div className="text-sm space-y-2">
      <p>Integrasi WhatsApp belum didefinisikan pada how-to-use.md. Mohon sediakan endpoint (mis. untuk menampilkan QR, cek status, dan disconnect). UI siap menampung alur tersebut.</p>
      <ul className="list-disc ml-5 opacity-80">
        <li>Ambil QR (GET) → tampilkan sebagai image/data URL</li>
        <li>Polling status hingga connected</li>
        <li>Disconnect (POST/DELETE) bila diperlukan</li>
      </ul>
    </div>
  );
}

function UploadInfo() {
  return (
    <div className="text-sm space-y-2">
      <p>Endpoint upload knowledge (PDF/DOC/DOCX, multiple) belum tercantum pada how-to-use.md. Setelah endpoint tersedia (multipart/form-data), tombol ini akan mengirim berkas dengan header Authorization.</p>
      <div>
        <label className="grid gap-1">
          <span className="text-xs">Pilih berkas (PDF/DOC/DOCX)</span>
          <input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple className="text-xs" />
        </label>
      </div>
    </div>
  );
}
