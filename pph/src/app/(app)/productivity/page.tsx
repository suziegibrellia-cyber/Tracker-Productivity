"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Star, Pencil, Trash2, X } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { PRIORITIES, STATUSES, PRIORITY_LABEL, STATUS_LABEL } from "@/lib/tasks";

type Task = { id: string; title: string; description: string | null; category: string | null; startDate: string | null; deadline: string | null;
  priority: string; status: string; estimatedDuration: number | null; actualDuration: number; isTopFocus: boolean };
const blank = { title: "", description: "", category: "", startDate: "", deadline: "", priority: "MEDIUM", status: "NOT_STARTED", estimatedDuration: "", isTopFocus: false };
const day = (v: string | null) => (v ? v.slice(0, 10) : "");
const fmt = (v: string | null) => (v ? new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" }).format(new Date(v)) : "-");

export default function ProductivityPage() {
  const [tasks, setTasks] = useState<Task[]>([]); const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"list" | "kanban">("list");
  const [q, setQ] = useState(""); const [fs, setFs] = useState(""); const [fp, setFp] = useState("");
  const [form, setForm] = useState<typeof blank | null>(null); const [editId, setEditId] = useState<string | null>(null); const [err, setErr] = useState("");

  const load = useCallback(async () => { setTasks(await (await fetch("/api/tasks")).json()); setLoading(false); }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => tasks.filter(t =>
    (!fs || t.status === fs) && (!fp || t.priority === fp) &&
    (!q || (t.title + " " + (t.description ?? "") + " " + (t.category ?? "")).toLowerCase().includes(q.toLowerCase()))), [tasks, q, fs, fp]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const res = await fetch(editId ? `/api/tasks/${editId}` : "/api/tasks", { method: editId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (!res.ok) return setErr((await res.json()).error);
    setForm(null); setEditId(null); load();
  }
  const patch = async (id: string, body: object) => { const r = await fetch(`/api/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); if (!r.ok) alert((await r.json()).error); load(); };
  const del = async (id: string) => { if (confirm("Hapus task ini?")) { await fetch(`/api/tasks/${id}`, { method: "DELETE" }); load(); } };
  const edit = (t: Task) => { setEditId(t.id); setForm({ title: t.title, description: t.description ?? "", category: t.category ?? "", startDate: day(t.startDate), deadline: day(t.deadline),
    priority: t.priority, status: t.status, estimatedDuration: t.estimatedDuration?.toString() ?? "", isTopFocus: t.isTopFocus }); };

  const Card = ({ t }: { t: Task }) => (
    <div className="card p-4 space-y-2">
      <div className="flex items-start gap-2">
        <button onClick={() => patch(t.id, { isTopFocus: !t.isTopFocus })} title="Top Focus" className={t.isTopFocus ? "text-lav-deep" : "text-line"}><Star size={18} fill={t.isTopFocus ? "currentColor" : "none"} /></button>
        <p className={`flex-1 font-medium ${t.status === "COMPLETED" ? "line-through text-mute" : ""}`}>{t.title}</p>
        <button onClick={() => edit(t)} className="text-mute"><Pencil size={16} /></button>
        <button onClick={() => del(t.id)} className="text-mute"><Trash2 size={16} /></button>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="px-2 py-1 rounded-full bg-lav-light text-lav-deep">{PRIORITY_LABEL[t.priority]}</span>
        {t.category && <span className="px-2 py-1 rounded-full bg-lav-soft text-mute">{t.category}</span>}
        <span className="text-mute py-1">Deadline: {fmt(t.deadline)}</span>
        {t.estimatedDuration != null && <span className="text-mute py-1">{t.actualDuration}/{t.estimatedDuration} mnt</span>}
      </div>
      <select className="input !py-1.5 text-sm" value={t.status} onChange={e => patch(t.id, { status: e.target.value })}>
        {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
    </div>);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-semibold">Personal Productivity</h1>
        <button className="btn flex items-center gap-2" onClick={() => { setEditId(null); setForm({ ...blank }); }}><Plus size={18} />New Task</button>
      </div>
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]"><Search size={18} className="absolute left-3 top-3.5 text-mute" /><input className="input pl-10" placeholder="Cari task…" value={q} onChange={e => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={fs} onChange={e => setFs(e.target.value)}><option value="">Semua Status</option>{STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
        <select className="input !w-auto" value={fp} onChange={e => setFp(e.target.value)}><option value="">Semua Prioritas</option>{PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}</select>
        <div className="flex rounded-xl bg-lav-soft p-1">{(["list", "kanban"] as const).map(v => (
          <button key={v} onClick={() => setTab(v)} className={`px-4 rounded-lg text-sm ${tab === v ? "bg-white shadow-soft text-lav-deep font-medium" : "text-mute"}`}>{v === "list" ? "List View" : "Kanban View"}</button>))}</div>
      </div>

      {loading ? <p className="text-mute">Memuat…</p> : tasks.length === 0 ? <EmptyState title="Belum ada task" desc="Klik “New Task” untuk menambahkan task pertamamu." />
        : shown.length === 0 ? <EmptyState title="Tidak ada hasil" desc="Ubah filter atau kata pencarian." />
        : tab === "list" ? <div className="grid gap-3">{shown.map(t => <Card key={t.id} t={t} />)}</div>
        : <div className="flex gap-4 overflow-x-auto pb-4">{STATUSES.map(s => (
            <div key={s} className="min-w-[260px] flex-1 bg-lav-soft rounded-xl2 p-3 space-y-3">
              <p className="text-sm font-medium text-lav-deep px-1">{STATUS_LABEL[s]} · {shown.filter(t => t.status === s).length}</p>
              {shown.filter(t => t.status === s).map(t => <Card key={t.id} t={t} />)}</div>))}</div>}

      {form && (
        <div className="fixed inset-0 z-[60] bg-ink/30 grid place-items-center p-4 overflow-y-auto">
          <form onSubmit={save} className="card w-full max-w-lg space-y-3">
            <div className="flex justify-between items-center"><h2 className="text-lg font-semibold">{editId ? "Edit Task" : "New Task"}</h2><button type="button" onClick={() => setForm(null)}><X /></button></div>
            <input className="input" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            <textarea className="input" rows={3} placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <input className="input" placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-mute">Start Date<input type="date" className="input mt-1" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></label>
              <label className="text-xs text-mute">Deadline<input type="date" className="input mt-1" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} /></label>
              <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>{PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}</select>
              <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
            </div>
            <input className="input" type="number" min={0} placeholder="Estimated Duration (menit)" value={form.estimatedDuration} onChange={e => setForm({ ...form, estimatedDuration: e.target.value })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isTopFocus} onChange={e => setForm({ ...form, isTopFocus: e.target.checked })} />Jadikan Top Focus (maks. 3)</label>
            {err && <p className="text-sm text-lav-deep bg-lav-soft rounded-xl px-4 py-2">{err}</p>}
            <button className="btn w-full">Simpan</button>
          </form>
        </div>)}
    </>
  );
}
