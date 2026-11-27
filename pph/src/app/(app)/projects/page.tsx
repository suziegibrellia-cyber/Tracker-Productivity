"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, ChevronDown, Check } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { PROJECT_STATUSES, PROJECT_LABEL } from "@/lib/projects";

type PTask = { id: string; title: string; status: string };
type Project = { id: string; name: string; objective: string | null; category: string | null; deadline: string | null; status: string;
  estimatedBudget: number; actualBudget: number; progress: number; tasks: PTask[] };
const blank = { name: "", objective: "", category: "", deadline: "", status: "PLANNING", estimatedBudget: "0", actualBudget: "0" };
const idr = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const api = (url: string, method: string, body?: object) => fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [form, setForm] = useState<typeof blank | null>(null); const [editId, setEditId] = useState<string | null>(null); const [err, setErr] = useState("");
  const [open, setOpen] = useState<string | null>(null); const [newTask, setNewTask] = useState("");

  const load = useCallback(async () => setProjects(await (await fetch("/api/projects")).json()), []);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const res = await api(editId ? `/api/projects/${editId}` : "/api/projects", editId ? "PATCH" : "POST", form!);
    if (!res.ok) return setErr((await res.json()).error);
    setForm(null); setEditId(null); load();
  }
  const edit = (p: Project) => { setEditId(p.id); setForm({ name: p.name, objective: p.objective ?? "", category: p.category ?? "", deadline: p.deadline?.slice(0, 10) ?? "",
    status: p.status, estimatedBudget: String(p.estimatedBudget), actualBudget: String(p.actualBudget) }); };
  const del = async (id: string) => { if (confirm("Hapus project? Task-nya tetap tersimpan.")) { await api(`/api/projects/${id}`, "DELETE"); load(); } };
  async function addTask(projectId: string) { if (!newTask.trim()) return; await api("/api/tasks", "POST", { title: newTask, projectId }); setNewTask(""); load(); }
  const toggleTask = async (t: PTask) => { await api(`/api/tasks/${t.id}`, "PATCH", { status: t.status === "COMPLETED" ? "NOT_STARTED" : "COMPLETED" }); load(); };
  const unlink = async (t: PTask) => { await api(`/api/tasks/${t.id}`, "PATCH", { projectId: null }); load(); };

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-semibold">My Projects</h1>
        <button className="btn flex items-center gap-2" onClick={() => { setEditId(null); setForm({ ...blank }); }}><Plus size={18} />New Project</button>
      </div>
      {projects === null ? <p className="text-mute">Memuat…</p> : projects.length === 0 ? <EmptyState title="Belum ada project" desc="Klik “New Project” untuk memulai project pertamamu." />
        : <div className="grid lg:grid-cols-2 gap-5">{projects.map(p => (
          <div key={p.id} className="card space-y-4">
            <div className="flex items-start gap-2">
              <div className="flex-1"><h3 className="font-semibold text-lg">{p.name}</h3>
                <p className="text-xs text-mute">{[p.category, PROJECT_LABEL[p.status], p.deadline && `Deadline ${p.deadline.slice(0, 10)}`].filter(Boolean).join(" · ")}</p></div>
              <button onClick={() => edit(p)} className="text-mute"><Pencil size={16} /></button>
              <button onClick={() => del(p.id)} className="text-mute"><Trash2 size={16} /></button>
            </div>
            {p.objective && <p className="text-sm text-mute">{p.objective}</p>}
            <div><div className="flex justify-between text-sm mb-1"><span className="text-mute">Progress ({p.tasks.filter(t => t.status === "COMPLETED").length}/{p.tasks.length} task)</span><span className="font-medium text-lav-deep">{p.progress}%</span></div>
              <div className="h-2.5 rounded-full bg-lav-light overflow-hidden"><div className="h-full bg-lav-deep rounded-full transition-all" style={{ width: `${p.progress}%` }} /></div></div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-lav-soft p-3"><p className="text-xs text-mute">Estimated</p><p className="font-medium">{idr(p.estimatedBudget)}</p></div>
              <div className={`rounded-xl p-3 ${p.actualBudget > p.estimatedBudget && p.estimatedBudget > 0 ? "bg-lav-light" : "bg-lav-soft"}`}><p className="text-xs text-mute">Actual</p><p className="font-medium">{idr(p.actualBudget)}</p></div>
            </div>
            <button onClick={() => { setOpen(open === p.id ? null : p.id); setNewTask(""); }} className="flex items-center gap-1 text-sm text-lav-deep font-medium">
              <ChevronDown size={16} className={open === p.id ? "rotate-180 transition" : "transition"} />Task Project</button>
            {open === p.id && (
              <div className="space-y-2">
                {p.tasks.length === 0 && <p className="text-sm text-mute">Belum ada task di project ini.</p>}
                {p.tasks.map(t => (
                  <div key={t.id} className="flex items-center gap-3 text-sm">
                    <button onClick={() => toggleTask(t)} className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 ${t.status === "COMPLETED" ? "bg-lav-deep border-lav-deep text-white" : "border-lav"}`}>{t.status === "COMPLETED" && <Check size={12} />}</button>
                    <span className={`flex-1 ${t.status === "COMPLETED" || t.status === "CANCELLED" ? "line-through text-mute" : ""}`}>{t.title}</span>
                    <button onClick={() => unlink(t)} title="Lepas dari project" className="text-mute"><X size={14} /></button>
                  </div>))}
                <form onSubmit={e => { e.preventDefault(); addTask(p.id); }} className="flex gap-2 pt-1">
                  <input className="input !py-2 text-sm" placeholder="Tambah task…" value={newTask} onChange={e => setNewTask(e.target.value)} />
                  <button className="btn !py-2 !px-3"><Plus size={16} /></button></form>
              </div>)}
          </div>))}</div>}

      {form && (
        <div className="fixed inset-0 z-[60] bg-ink/30 grid place-items-center p-4 overflow-y-auto">
          <form onSubmit={save} className="card w-full max-w-lg space-y-3">
            <div className="flex justify-between items-center"><h2 className="text-lg font-semibold">{editId ? "Edit Project" : "New Project"}</h2><button type="button" onClick={() => setForm(null)}><X /></button></div>
            <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <textarea className="input" rows={3} placeholder="Objective" value={form.objective} onChange={e => setForm({ ...form, objective: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input className="input" placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
              <input type="date" className="input" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
              <select className="input col-span-2" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{PROJECT_STATUSES.map(s => <option key={s} value={s}>{PROJECT_LABEL[s]}</option>)}</select>
              <label className="text-xs text-mute">Estimated Budget (Rp)<input type="number" min={0} className="input mt-1" value={form.estimatedBudget} onChange={e => setForm({ ...form, estimatedBudget: e.target.value })} /></label>
              <label className="text-xs text-mute">Actual Budget (Rp)<input type="number" min={0} className="input mt-1" value={form.actualBudget} onChange={e => setForm({ ...form, actualBudget: e.target.value })} /></label>
            </div>
            {err && <p className="text-sm text-lav-deep bg-lav-soft rounded-xl px-4 py-2">{err}</p>}
            <button className="btn w-full">Simpan</button>
          </form>
        </div>)}
    </>
  );
}
