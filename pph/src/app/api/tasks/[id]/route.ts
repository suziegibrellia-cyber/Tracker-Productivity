import { prisma } from "@/lib/prisma";
import { parseTask } from "@/lib/tasks";
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  try {
    const data = parseTask(await req.json(), true);
    if (data.isTopFocus) {
      const n = await prisma.task.count({ where: { isTopFocus: true, id: { not: id }, status: { notIn: ["COMPLETED", "CANCELLED"] } } });
      if (n >= 3) return Response.json({ error: "Maksimal 3 Top Focus aktif." }, { status: 400 });
    }
    return Response.json(await prisma.task.update({ where: { id }, data: data as never }));
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
}
export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  await prisma.task.delete({ where: { id } }).catch(() => null);
  return Response.json({ ok: true });
}
