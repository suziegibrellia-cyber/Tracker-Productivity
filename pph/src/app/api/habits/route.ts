import { prisma } from "@/lib/prisma";
import { todayKey } from "@/lib/date";
import { calcStreak } from "@/lib/habits";
export const dynamic = "force-dynamic";

export async function GET() {
  const today = todayKey();
  const habits = await prisma.habit.findMany({ where: { archived: false }, include: { logs: { select: { date: true } } }, orderBy: { createdAt: "asc" } });
  return Response.json(habits.map(h => {
    const dates = h.logs.map(l => l.date);
    return { id: h.id, name: h.name, doneToday: dates.includes(today), streak: calcStreak(dates, today), total: dates.length };
  }));
}
export async function POST(req: Request) {
  const { name } = await req.json();
  if (typeof name !== "string" || !name.trim()) return Response.json({ error: "Nama habit wajib diisi." }, { status: 400 });
  return Response.json(await prisma.habit.create({ data: { name: name.trim() } }), { status: 201 });
}
