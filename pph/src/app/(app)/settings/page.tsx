"use client";
import { useState } from "react";
import { Download, KeyRound } from "lucide-react";

export default function SettingsPage() {
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const res = await fetch("/api/settings/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await res.json(); setBusy(false);
    if (res.ok) { setF({ current: "", next: "", confirm: "" }); setMsg({ ok: true, text: "Password berhasil diubah." }); } else setMsg({ ok: false, text: d.error });
  }
  return (
    <>
      <h1 className="text-2xl font-semibold mb-8">Settings</h1>
      <div className="grid lg:grid-cols-2 gap-8 items-start">
        <form onSubmit={submit} className="card space-y-3">
          <div className="flex items-center gap-2 mb-1"><KeyRound size={20} className="text-lav-deep" /><h2 className="text-lg font-semibold">Change Password</h2></div>
          <input className="input" type="password" placeholder="Password lama" value={f.current} onChange={e => setF({ ...f, current: e.target.value })} required />
          <input className="input" type="password" placeholder="Password baru (min. 8 karakter)" value={f.next} onChange={e => setF({ ...f, next: e.target.value })} required />
          <input className="input" type="password" placeholder="Konfirmasi password baru" value={f.confirm} onChange={e => setF({ ...f, confirm: e.target.value })} required />
          {msg && <p className="text-sm text-lav-deep bg-lav-soft rounded-xl px-4 py-2">{msg.text}</p>}
          <button className="btn w-full" disabled={busy}>Ubah Password</button>
        </form>
        <div className="card space-y-3">
          <div className="flex items-center gap-2"><Download size={20} className="text-lav-deep" /><h2 className="text-lg font-semibold">Export Data</h2></div>
          <p className="text-sm text-mute">Unduh seluruh data (task, goal, habit, project, sesi fokus, catatan) sebagai file JSON untuk backup. Password tidak ikut diekspor.</p>
          <a href="/api/settings/export" download className="btn inline-block text-center w-full">Download Backup JSON</a>
        </div>
      </div>
    </>
  );
}
