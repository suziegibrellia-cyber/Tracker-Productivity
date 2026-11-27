import { prisma } from "@/lib/prisma";
import { parseGoal } from "@/lib/goals";
type Ctx = { params: Promise<{ id: string }> };
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  try { return Response.json(await prisma.goal.update({ where: { id }, data: parseGoal(await req.json(), true) as never })); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
}
export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  await prisma.goal.delete({ where: { id } }).catch(() => null);
  return Response.json({ ok: true });
}
