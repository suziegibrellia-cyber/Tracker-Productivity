"use client";
import { useState } from "react";
import { X, ListChecks, Repeat, Target, FolderKanban, StickyNote } from "lucide-react";

const TYPES = [
  { key: "task", label: "Task", icon: ListChecks }, { key: "habit", label: "Habit", icon: Repeat }, { key: "goal", label: "Goal", icon: Target },
  { key: "project", label: "Project", icon: FolderKanban }, { key: "note", label: "Note", icon: StickyNote },
] as const;
type Kind = (typeof TYPES)[number]["key"];

export default function CaptureModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [kind, setKind] = useState<Kind>("task");
  const [title, setTitle] = useState(""); const [content, setContent] = useState("");
  const [priority, setPriority] = useState("MEDIUM"); const [deadline, setDeadline] = useState(""); const [target, setTarget] = useState("100");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const map: Record<Kind, [string, object]> = {
      task: ["/api/tasks", { title, priority, deadline }], habit: ["/api/habits", { name: title }],
      goal: ["/api/goals", { title, target, type: "MONTHLY", current: 0 }], project: ["/api/projects", { name: title }],
      note: ["/api/notes", { title, content }],
    };
    const [url, body] = map[kind];
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (!res.ok) return setErr((await res.json()).error);
    onSaved();
  }
  return (
    <div className="fixed inset-0 z-[70] bg-ink/30 grid place-items-center p-4 overflow-y-auto" onClick={onClose}>
      <form onSubmit={submit} onClick={e => e.stopPropagation()} className="card w-full max-w-md space-y-4">
        <div className="flex justify-between items-center"><h2 className="text-lg font-semibold">Quick Capture</h2><button type="button" onClick={onClose}><X /></button></div>
        <div className="grid grid-cols-5 gap-2">{TYPES.map(({ key, label, icon: Icon }) => (
          <button type="button" key={key} onClick={() => { setKind(key); setErr(""); }}
            className={`flex flex-col items-center gap-1 rounded-xl py-2 text-xs ${kind === key ? "bg-lav-light text-lav-deep font-medium" : "bg-lav-soft text-mute"}`}><Icon size={18} />{label}</button>))}</div>
        <input className="input" autoFocus placeholder={kind === "habit" || kind === "project" ? "Nama" : kind === "note" ? "Judul (opsional)" : "Judul"} value={title} onChange={e => setTitle(e.target.value)} required={kind !== "note"} />
        {kind === "note" && <textarea className="input" rows={4} placeholder="Tulis catatan…" value={content} onChange={e => setContent(e.target.value)} required />}
        {kind === "task" && (
          <div className="grid grid-cols-2 gap-3">
            <select className="input" value={priority} onChange={e => setPriority(e.target.value)}>{["LOW", "MEDIUM", "HIGH", "URGENT"].map(p => <option key={p} value={p}>{p[0] + p.slice(1).toLowerCase()}</option>)}</select>
            <input type="date" className="input" value={deadline} onChange={e => setDeadline(e.target.value)} /></div>)}
        {kind === "goal" && <label className="text-xs text-mute">Target<input type="number" min={1} step="any" className="input mt-1" value={target} onChange={e => setTarget(e.target.value)} required /></label>}
        {err && <p className="text-sm text-lav-deep bg-lav-soft rounded-xl px-4 py-2">{err}</p>}
        <button className="btn w-full" disabled={busy}>Simpan</button>
      </form>
    </div>
  );
}
