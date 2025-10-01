2025-10-01 14:54 +07:00 — Tambah layout, homepage, dan floating chat.
- File: src/app/layout.tsx, src/app/page.tsx, src/components/Header.tsx, src/components/Footer.tsx, src/components/FloatingChat.tsx, src/components/MessageBubble.tsx, src/types/chat.ts
- Perubahan: Buat Header/Footer minimal; ganti homepage dengan hero ringkas (judul, 3 manfaat, CTA “Mulai Buat Agent”); tambah FloatingChat (form email+pesan, loading, error, balasan AI, riwayat di state klien, aksesibilitas ESC/focus trap/keyboard); definisi tipe ChatMessage & ChatRequest.
- Alasan: Penuhi spesifikasi UI/UX, aksesibilitas, dan alur fetch ke endpoint n8n sesuai permintaan.

2025-10-01 15:09 +07:00 — Tambah autentikasi dan dashboard; sesuaikan chat.
- File: src/contexts/AuthContext.tsx, src/lib/api.ts, src/app/login/page.tsx, src/app/register/page.tsx, src/app/dashboard/layout.tsx, src/app/dashboard/page.tsx, src/components/Header.tsx, src/components/FloatingChat.tsx, src/app/layout.tsx, src/app/page.tsx
- Perubahan: Implementasi Login/Daftar sesuai how-to-use.md (POST query params); simpan JWT+email di AuthContext (localStorage). Tambahkan Dashboard (list agents via GET /agents). Pindahkan FloatingChat agar hanya muncul di dashboard dan gunakan email dari data login (hapus input email di chat). Ubah CTA Home menuju /login atau /dashboard. Hapus chat melayang dari layout global.
- Alasan: Sesuaikan dengan kebutuhan backend autentikasi dan permintaan agar email diambil dari data login serta chat hanya ada di dashboard.

2025-10-01 16:03 +07:00 — Perkaya Dashboard: detail agent + aksi.
- File: src/app/dashboard/page.tsx, src/components/ToolIcon.tsx, src/components/Modal.tsx, src/app/dashboard/agents/[id]/page.tsx
- Perubahan: Tampilkan nama, status, dan tools (dengan ikon) untuk tiap agent; tombol Try (buka tab baru ke halaman eksekusi agent), Edit (modal PUT /agents/{id}), Delete (DELETE /agents/{id}). Tambah modal Connect (placeholder karena endpoint WhatsApp tidak ada di how-to-use.md) dan Add Knowledge (UI upload PDF/DOCX; menunggu endpoint upload). Ambil daftar tools via GET /tools untuk pemetaan ikon/label.
- Alasan: Penuhi kebutuhan UI aksi agent tanpa menambah atau mengubah flow backend; fitur Connect/Upload disiapkan UI‑nya dan menunggu spesifikasi endpoint pada how-to-use.md. Selaraskan dengan db.md (status agent enum, struktur executions memakai output jsonb) dan perbaiki tampilan riwayat eksekusi agar menampilkan output bila response tidak tersedia.
