import { prisma } from "@/lib/prisma";
import { todayKey } from "@/lib/date";
export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const date = todayKey();
  const where = { habitId_date: { habitId: id, date } };
  const existing = await prisma.habitLog.findUnique({ where });
  if (existing) await prisma.habitLog.delete({ where }); else await prisma.habitLog.create({ data: { habitId: id, date } });
  return Response.json({ done: !existing });
}
