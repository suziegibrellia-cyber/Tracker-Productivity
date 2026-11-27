"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Check, Flame } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { GOAL_TYPES, GOAL_LABEL } from "@/lib/goals";

type Habit = { id: string; name: string; doneToday: boolean; streak: number; total: number };
type Goal = { id: string; title: string; type: string; target: number; current: number; unit: string | null; deadline: string | null };
const blank = { title: "", type: "MONTHLY", target: "100", current: "0", unit: "", deadline: "" };
const post = (url: string, method: string, body?: object) => fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });

export default function GoalsHabitsPage() {
  const [habits, setHabits] = useState<Habit[] | null>(null); const [goals, setGoals] = useState<Goal[] | null>(null);
  const [newHabit, setNewHabit] = useState(""); const [form, setForm] = useState<typeof blank | null>(null);
  const [editId, setEditId] = useState<string | null>(null); const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const [h, g] = await Promise.all([fetch("/api/habits").then(r => r.json()), fetch("/api/goals").then(r => r.json())]);
    setHabits(h); setGoals(g);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function addHabit(e: React.FormEvent) { e.preventDefault(); if (!newHabit.trim()) return; await post("/api/habits", "POST", { name: newHabit }); setNewHabit(""); load(); }
  async function toggle(id: string) { await post(`/api/habits/${id}/toggle`, "POST"); load(); }
  async function renameHabit(h: Habit) { const name = prompt("Nama habit:", h.name); if (name?.trim()) { await post(`/api/habits/${h.id}`, "PATCH", { name }); load(); } }
  async function delHabit(id: string) { if (confirm("Hapus habit beserta riwayatnya?")) { await post(`/api/habits/${id}`, "DELETE"); load(); } }

  async function saveGoal(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const res = await post(editId ? `/api/goals/${editId}` : "/api/goals", editId ? "PATCH" : "POST", form!);
    if (!res.ok) return setErr((await res.json()).error);
    setForm(null); setEditId(null); load();
  }
  const editGoal = (g: Goal) => { setEditId(g.id); setForm({ title: g.title, type: g.type, target: String(g.target), current: String(g.current), unit: g.unit ?? "", deadline: g.deadline?.slice(0, 10) ?? "" }); };
  async function setProgress(g: Goal) { const v = prompt("Progress saat ini:", String(g.current)); if (v !== null && Number(v) >= 0) { await post(`/api/goals/${g.id}`, "PATCH", { current: Number(v) }); load(); } }
  async function delGoal(id: string) { if (confirm("Hapus goal ini?")) { await post(`/api/goals/${id}`, "DELETE"); load(); } }

  const doneCount = habits?.filter(h => h.doneToday).length ?? 0;
  return (
    <>
      <h1 className="text-2xl font-semibold mb-8">Goals & Habits</h1>
      <div className="grid xl:grid-cols-2 gap-8">
        <section>
          <div className="flex justify-between items-baseline mb-4"><h2 className="text-lg font-semibold">Daily Habits</h2>
            {habits && habits.length > 0 && <span className="text-sm text-mute">{doneCount}/{habits.length} hari ini</span>}</div>
          <form onSubmit={addHabit} className="flex gap-2 mb-4">
            <input className="input" placeholder="Tambah habit baru…" value={newHabit} onChange={e => setNewHabit(e.target.value)} />
            <button className="btn" aria-label="Tambah"><Plus size={18} /></button></form>
          {habits === null ? <p className="text-mute">Memuat…</p> : habits.length === 0 ? <EmptyState title="Belum ada habit" desc="Tambahkan kebiasaan harian pertamamu di atas." />
            : <div className="space-y-3">{habits.map(h => (
              <div key={h.id} className="card p-4 flex items-center gap-3">
                <button onClick={() => toggle(h.id)} aria-label="Toggle" className={`w-7 h-7 rounded-full border-2 grid place-items-center shrink-0 ${h.doneToday ? "bg-lav-deep border-lav-deep text-white" : "border-lav"}`}>{h.doneToday && <Check size={16} />}</button>
                <div className="flex-1 min-w-0"><p className={h.doneToday ? "text-mute line-through" : "font-medium"}>{h.name}</p>
                  <p className="text-xs text-mute">Total {h.total} hari</p></div>
                <span className="flex items-center gap-1 text-sm text-lav-deep bg-lav-light rounded-full px-3 py-1"><Flame size={14} />{h.streak}</span>
                <button onClick={() => renameHabit(h)} className="text-mute"><Pencil size={16} /></button>
                <button onClick={() => delHabit(h.id)} className="text-mute"><Trash2 size={16} /></button>
              </div>))}</div>}
        </section>

        <section>
          <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-semibold">Goals</h2>
            <button className="btn !py-2 flex items-center gap-2" onClick={() => { setEditId(null); setForm({ ...blank }); }}><Plus size={16} />New Goal</button></div>
          {goals === null ? <p className="text-mute">Memuat…</p> : goals.length === 0 ? <EmptyState title="Belum ada goal" desc="Klik “New Goal” untuk menetapkan tujuan pertamamu." />
            : <div className="space-y-3">{goals.map(g => {
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              return (
                <div key={g.id} className="card p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1"><p className="font-medium">{g.title}</p>
                      <p className="text-xs text-mute">{GOAL_LABEL[g.type]}{g.deadline && ` · s/d ${g.deadline.slice(0, 10)}`}</p></div>
                    <button onClick={() => editGoal(g)} className="text-mute"><Pencil size={16} /></button>
                    <button onClick={() => delGoal(g.id)} className="text-mute"><Trash2 size={16} /></button></div>
                  <div className="h-2.5 rounded-full bg-lav-light overflow-hidden"><div className="h-full bg-lav-deep rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
                  <div className="flex justify-between text-sm"><span className="text-mute">{g.current} / {g.target} {g.unit ?? ""}</span>
                    <button onClick={() => setProgress(g)} className="text-lav-deep font-medium">{pct}% · Update</button></div>
                </div>);
            })}</div>}
        </section>
      </div>

      {form && (
        <div className="fixed inset-0 z-[60] bg-ink/30 grid place-items-center p-4 overflow-y-auto">
          <form onSubmit={saveGoal} className="card w-full max-w-md space-y-3">
            <div className="flex justify-between items-center"><h2 className="text-lg font-semibold">{editId ? "Edit Goal" : "New Goal"}</h2><button type="button" onClick={() => setForm(null)}><X /></button></div>
            <input className="input" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{GOAL_TYPES.map(t => <option key={t} value={t}>{GOAL_LABEL[t]}</option>)}</select>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-mute">Target<input type="number" min={1} step="any" className="input mt-1" value={form.target} onChange={e => setForm({ ...form, target: e.target.value })} required /></label>
              <label className="text-xs text-mute">Progress<input type="number" min={0} step="any" className="input mt-1" value={form.current} onChange={e => setForm({ ...form, current: e.target.value })} /></label>
              <input className="input" placeholder="Satuan (mis. buku, kg)" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} />
              <input type="date" className="input" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
            </div>
            {err && <p className="text-sm text-lav-deep bg-lav-soft rounded-xl px-4 py-2">{err}</p>}
            <button className="btn w-full">Simpan</button>
          </form>
        </div>)}
    </>
  );
}
