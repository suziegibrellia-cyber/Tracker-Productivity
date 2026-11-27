import Link from "next/link";
import { Star, Check, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { greeting, longDate, todayKey } from "@/lib/date";
import { progress } from "@/lib/projects";
import { GOAL_LABEL } from "@/lib/goals";
export const dynamic = "force-dynamic";

const Bar = ({ pct }: { pct: number }) => (
  <div className="h-2 rounded-full bg-lav-light overflow-hidden"><div className="h-full bg-lav-deep rounded-full" style={{ width: `${pct}%` }} /></div>);
const Widget = ({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) => (
  <section className="card space-y-4">
    <div className="flex justify-between items-baseline"><h2 className="font-semibold">{title}</h2>
      {href && <Link href={href} className="text-xs text-lav-deep">Lihat semua</Link>}</div>{children}</section>);
const Empty = ({ text }: { text: string }) => <p className="text-sm text-mute py-4 text-center">{text}</p>;

export default async function Overview() {
  const today = todayKey();
  const dayStart = new Date(`${today}T00:00:00+07:00`); // awal hari WIB; deadline hari ini belum overdue
  const open = { notIn: ["COMPLETED", "CANCELLED"] as ("COMPLETED" | "CANCELLED")[] };
  const [total, done, pending, overdue, focus, habits, projects, goals] = await Promise.all([
    prisma.task.count(),
    prisma.task.count({ where: { status: "COMPLETED" } }),
    prisma.task.count({ where: { status: open } }),
    prisma.task.count({ where: { status: open, deadline: { lt: dayStart } } }),
    prisma.task.findMany({ where: { isTopFocus: true, status: open }, orderBy: { deadline: "asc" }, take: 3 }),
    prisma.habit.findMany({ where: { archived: false }, include: { logs: { where: { date: today }, select: { id: true } } }, orderBy: { createdAt: "asc" } }),
    prisma.project.findMany({ where: { status: "ACTIVE" }, include: { tasks: { select: { status: true } } }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.goal.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const habitDone = habits.filter(h => h.logs.length > 0).length;
  const stats: [string, number][] = [["Total", total], ["Completed", done], ["Pending", pending], ["Overdue", overdue]];

  return (
    <>
      <h1 className="text-3xl font-semibold">{greeting()} 🌸</h1>
      <p className="text-mute mb-8">{longDate()}</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(([l, v]) => (<div key={l} className="card"><p className="text-sm text-mute">{l}</p><p className="text-3xl font-semibold text-lav-deep">{v}</p></div>))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Widget title="Today's Focus" href="/productivity">
          {focus.length === 0 ? <Empty text="Belum ada prioritas. Tandai bintang pada task di Productivity (maks. 3)." /> :
            <ul className="space-y-3">{focus.map(t => (
              <li key={t.id} className="flex items-center gap-3"><Star size={18} className="text-lav-deep shrink-0" fill="currentColor" />
                <span className="flex-1">{t.title}</span>
                {t.deadline && <span className="text-xs text-mute">{t.deadline.toISOString().slice(0, 10)}</span>}</li>))}</ul>}
        </Widget>

        <Widget title="Habit Progress Hari Ini" href="/goals-habits">
          {habits.length === 0 ? <Empty text="Belum ada habit. Tambahkan di Goals & Habits." /> : <>
            <div><div className="flex justify-between text-sm mb-1"><span className="text-mute">{habitDone}/{habits.length} selesai</span><span className="text-lav-deep font-medium">{Math.round((habitDone / habits.length) * 100)}%</span></div>
              <Bar pct={Math.round((habitDone / habits.length) * 100)} /></div>
            <ul className="space-y-2">{habits.map(h => (
              <li key={h.id} className="flex items-center gap-3 text-sm">
                <span className={`w-5 h-5 rounded-full border-2 grid place-items-center ${h.logs.length ? "bg-lav-deep border-lav-deep text-white" : "border-lav"}`}>{h.logs.length > 0 && <Check size={12} />}</span>
                <span className={h.logs.length ? "text-mute line-through" : ""}>{h.name}</span></li>))}</ul></>}
        </Widget>

        <Widget title="Active Projects" href="/projects">
          {projects.length === 0 ? <Empty text="Belum ada project berstatus Active." /> :
            <ul className="space-y-4">{projects.map(p => { const pct = progress(p.tasks); return (
              <li key={p.id} className="space-y-1"><div className="flex justify-between text-sm"><span>{p.name}</span><span className="text-lav-deep font-medium">{pct}%</span></div><Bar pct={pct} /></li>); })}</ul>}
        </Widget>

        <Widget title="Goal Progress" href="/goals-habits">
          {goals.length === 0 ? <Empty text="Belum ada goal. Tetapkan di Goals & Habits." /> :
            <ul className="space-y-4">{goals.map(g => { const pct = Math.min(100, Math.round((g.current / g.target) * 100)); return (
              <li key={g.id} className="space-y-1"><div className="flex justify-between text-sm"><span>{g.title} <span className="text-xs text-mute">· {GOAL_LABEL[g.type]}</span></span><span className="text-lav-deep font-medium">{pct}%</span></div><Bar pct={pct} /></li>); })}</ul>}
        </Widget>

        <div className="lg:col-span-2">
          <Widget title="Financial Snapshot" href="/finance">
            <div className="text-center py-4 space-y-2"><div className="mx-auto w-12 h-12 rounded-2xl bg-lav-light grid place-items-center text-lav-deep"><Wallet size={22} /></div>
              <p className="text-sm text-mute">Modul Finance belum aktif. Ringkasan keuangan akan tampil di sini setelah modul dikembangkan.</p></div>
          </Widget>
        </div>
      </div>
    </>
  );
}
