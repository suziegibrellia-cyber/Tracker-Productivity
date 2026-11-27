import { prisma } from "@/lib/prisma";
import { parseTask } from "@/lib/tasks";
export const dynamic = "force-dynamic";

export async function GET() {
  const tasks = await prisma.task.findMany({ orderBy: [{ isTopFocus: "desc" }, { deadline: "asc" }, { createdAt: "desc" }] });
  return Response.json(tasks);
}
export async function POST(req: Request) {
  try {
    const data = parseTask(await req.json());
    if (data.isTopFocus) {
      const n = await prisma.task.count({ where: { isTopFocus: true, status: { notIn: ["COMPLETED", "CANCELLED"] } } });
      if (n >= 3) return Response.json({ error: "Maksimal 3 Top Focus aktif." }, { status: 400 });
    }
    return Response.json(await prisma.task.create({ data: data as never }), { status: 201 });
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
}
