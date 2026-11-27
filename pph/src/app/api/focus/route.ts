import { prisma } from "@/lib/prisma";
import { todayKey } from "@/lib/date";
export const dynamic = "force-dynamic";
const TYPES = ["POMODORO", "SHORT_BREAK", "LONG_BREAK", "CUSTOM"];

export async function GET() {
  const dayStart = new Date(`${todayKey()}T00:00:00+07:00`); // Asia/Jakarta (UTC+7, tanpa DST)
  const [sessions, today] = await Promise.all([
    prisma.focusSession.findMany({ orderBy: { endedAt: "desc" }, take: 20, include: { task: { select: { title: true } } } }),
    prisma.focusSession.aggregate({ _sum: { minutes: true }, _count: true, where: { endedAt: { gte: dayStart }, type: { in: ["POMODORO", "CUSTOM"] } } }),
  ]);
  return Response.json({ sessions, todayMinutes: today._sum.minutes ?? 0, todayCount: today._count });
}

export async function POST(req: Request) {
  const b = await req.json();
  const minutes = Math.round(Number(b.minutes));
  if (!TYPES.includes(b.type)) return Response.json({ error: "Tipe sesi tidak valid." }, { status: 400 });
  if (!(minutes >= 1 && minutes <= 600)) return Response.json({ error: "Durasi harus 1–600 menit." }, { status: 400 });
  const isFocus = b.type === "POMODORO" || b.type === "CUSTOM";
  const taskId = isFocus && typeof b.taskId === "string" && b.taskId ? b.taskId : null;
  try {
    const session = await prisma.$transaction(async tx => {
      const s = await tx.focusSession.create({ data: { type: b.type, minutes, taskId, startedAt: b.startedAt ? new Date(b.startedAt) : new Date() } });
      if (taskId) await tx.task.update({ where: { id: taskId }, data: { actualDuration: { increment: minutes } } });
      return s;
    });
    return Response.json(session, { status: 201 });
  } catch { return Response.json({ error: "Task tidak ditemukan." }, { status: 400 }); }
}
