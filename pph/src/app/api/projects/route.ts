import { prisma } from "@/lib/prisma";
import { parseProject, progress } from "@/lib/projects";
export const dynamic = "force-dynamic";

export async function GET() {
  const list = await prisma.project.findMany({ orderBy: { createdAt: "desc" },
    include: { tasks: { select: { id: true, title: true, status: true }, orderBy: { createdAt: "asc" } } } });
  return Response.json(list.map(p => ({ ...p, estimatedBudget: Number(p.estimatedBudget), actualBudget: Number(p.actualBudget), progress: progress(p.tasks) })));
}
export async function POST(req: Request) {
  try { return Response.json(await prisma.project.create({ data: parseProject(await req.json()) as never }), { status: 201 }); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
}
