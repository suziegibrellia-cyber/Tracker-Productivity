import { prisma } from "@/lib/prisma";
import { parseGoal } from "@/lib/goals";
export const dynamic = "force-dynamic";
export async function GET() { return Response.json(await prisma.goal.findMany({ orderBy: { createdAt: "desc" } })); }
export async function POST(req: Request) {
  try { return Response.json(await prisma.goal.create({ data: parseGoal(await req.json()) as never }), { status: 201 }); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
}
