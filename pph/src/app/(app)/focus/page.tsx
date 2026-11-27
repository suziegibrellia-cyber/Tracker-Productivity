"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, Square } from "lucide-react";
import EmptyState from "@/components/EmptyState";

type Mode = "POMODORO" | "SHORT_BREAK" | "LONG_BREAK" | "CUSTOM";
const MODES: { key: Mode; label: string; min: number }[] = [
  { key: "POMODORO", label: "Pomodoro 25m", min: 25 }, { key: "SHORT_BREAK", label: "Short Break 5m", min: 5 },
  { key: "LONG_BREAK", label: "Long Break 15m", min: 15 }, { key: "CUSTOM", label: "Custom", min: 30 },
];
type Task = { id: string; title: string; status: string };
type Sess = { id: string; type: Mode; minutes: number; endedAt: string; task: { title: string } | null };
const mmss = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
const label = (t: Mode) => MODES.find(m => m.key === t)!.label.replace(/ \d+m/, "");

export default function FocusPage() {
  const [mode, setMode] = useState<Mode>("POMODORO"); const [custom, setCustom] = useState(30);
  const [state, setState] = useState<"idle" | "running" | "paused">("idle");
  const [remaining, setRemaining] = useState(25 * 60000);
  const [tasks, setTasks] = useState<Task[]>([]); const [taskId, setTaskId] = useState("");
  const [history, setHistory] = useState<Sess[] | null>(null); const [today, setToday] = useState({ minutes: 0, count: 0 });
  const [msg, setMsg] = useState("");
  const endAt = useRef(0); const startedAt = useRef<Date | null>(null);

  const totalMs = (mode === "CUSTOM" ? custom : MODES.find(m => m.key === mode)!.min) * 60000;
  const isFocus = mode === "POMODORO" || mode === "CUSTOM";

  const loadHistory = useCallback(async () => {
    const d = await (await fetch("/api/focus")).json(); setHistory(d.sessions); setToday({ minutes: d.todayMinutes, count: d.todayCount });
  }, []);
  useEffect(() => {
    loadHistory();
    fetch("/api/tasks").then(r => r.json()).then((t: Task[]) => setTasks(t.filter(x => x.status !== "COMPLETED" && x.status !== "CANCELLED")));
  }, [loadHistory]);

  const save = useCallback(async (elapsedMs: number, finished: boolean) => {
    const minutes = Math.round(elapsedMs / 60000);
    setState("idle"); setRemaining(totalMs); startedAt.current = null;
    if (minutes < 1) { setMsg("Sesi terlalu singkat (< 1 menit), tidak disimpan."); return; }
    const res = await fetch("/api/focus", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: mode, minutes, taskId: isFocus ? taskId : "", startedAt: new Date(Date.now() - elapsedMs).toISOString() }) });
    setMsg(res.ok ? (finished ? `Sesi selesai! ${minutes} menit tersimpan 🌸` : `${minutes} menit tersimpan.`) : (await res.json()).error);
    loadHistory();
  }, [mode, taskId, isFocus, totalMs, loadHistory]);

  // Timer berbasis timestamp agar tetap akurat saat tab di-background.
  useEffect(() => {
    if (state !== "running") return;
    const id = setInterval(() => {
      const left = endAt.current - Date.now();
      if (left <= 0) { clearInterval(id); save(totalMs, true); } else setRemaining(left);
    }, 250);
    return () => clearInterval(id);
  }, [state, save, totalMs]);

  useEffect(() => { document.title = state === "idle" ? "Focus Center" : `${mmss(remaining)} · Focus`; return () => { document.title = "Personal Productivity Hub"; }; }, [remaining, state]);

  const start = () => { setMsg(""); if (state === "idle") startedAt.current = new Date(); endAt.current = Date.now() + remaining; setState("running"); };
  const pause = () => { setRemaining(endAt.current - Date.now()); setState("paused"); };
  const pickMode = (m: Mode) => { if (state !== "idle") return; setMode(m); setRemaining((m === "CUSTOM" ? custom : MODES.find(x => x.key === m)!.min) * 60000); setMsg(""); };
  const setCustomMin = (v: number) => { const n = Math.min(600, Math.max(1, v || 1)); setCustom(n); if (state === "idle") setRemaining(n * 60000); };

  const pct = 1 - remaining / totalMs;
  const R = 110, C = 2 * Math.PI * R;
  return (
    <>
      <h1 className="text-2xl font-semibold mb-8">Focus Center</h1>
      <div className="grid xl:grid-cols-[1fr_360px] gap-8">
        <div className="card flex flex-col items-center gap-6 py-10">
          <div className="flex flex-wrap justify-center gap-2">{MODES.map(m => (
            <button key={m.key} onClick={() => pickMode(m.key)} disabled={state !== "idle"}
              className={`px-4 py-2 rounded-full text-sm transition ${mode === m.key ? "bg-lav-deep text-white" : "bg-lav-soft text-mute"} disabled:opacity-60`}>{m.label}</button>))}</div>
          {mode === "CUSTOM" && <label className="text-sm text-mute flex items-center gap-2">Durasi (menit)
            <input type="number" min={1} max={600} disabled={state !== "idle"} className="input !w-24 !py-2" value={custom} onChange={e => setCustomMin(Number(e.target.value))} /></label>}
          <div className="relative w-64 h-64">
            <svg viewBox="0 0 250 250" className="w-full h-full -rotate-90">
              <circle cx="125" cy="125" r={R} fill="none" stroke="#E9E0F5" strokeWidth="12" />
              <circle cx="125" cy="125" r={R} fill="none" stroke="#8270AA" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-5xl font-semibold tabular-nums text-ink">{mmss(remaining)}</div>
          </div>
          {isFocus && (
            <select className="input max-w-sm" value={taskId} onChange={e => setTaskId(e.target.value)} disabled={state !== "idle"}>
              <option value="">— Tanpa task —</option>{tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select>)}
          <div className="flex gap-3">
            {state === "running" ? <button className="btn flex items-center gap-2" onClick={pause}><Pause size={18} />Pause</button>
              : <button className="btn flex items-center gap-2" onClick={start}><Play size={18} />{state === "paused" ? "Resume" : "Start"}</button>}
            <button disabled={state === "idle"} onClick={() => save(totalMs - (state === "running" ? endAt.current - Date.now() : remaining), false)}
              className="rounded-xl border border-lav text-lav-deep px-5 py-3 font-medium flex items-center gap-2 disabled:opacity-40"><Square size={16} />Stop & Save</button>
          </div>
          {msg && <p className="text-sm text-lav-deep bg-lav-soft rounded-xl px-4 py-2">{msg}</p>}
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="card p-4"><p className="text-sm text-mute">Fokus hari ini</p><p className="text-2xl font-semibold text-lav-deep">{today.minutes} mnt</p></div>
            <div className="card p-4"><p className="text-sm text-mute">Sesi hari ini</p><p className="text-2xl font-semibold text-lav-deep">{today.count}</p></div>
          </div>
          <div>
            <h2 className="font-semibold mb-3">Riwayat Sesi</h2>
            {history === null ? <p className="text-mute">Memuat…</p> : history.length === 0 ? <EmptyState title="Belum ada sesi" desc="Mulai timer pertamamu." />
              : <div className="space-y-2">{history.map(s => (
                <div key={s.id} className="card p-3 flex justify-between text-sm">
                  <div><p className="font-medium">{label(s.type)} · {s.minutes} mnt</p><p className="text-xs text-mute">{s.task?.title ?? "Tanpa task"}</p></div>
                  <p className="text-xs text-mute text-right">{new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(s.endedAt))}</p>
                </div>))}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
