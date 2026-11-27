import { prisma } from "@/lib/prisma";
import { todayKey } from "@/lib/date";
export const dynamic = "force-dynamic";
// Password (WorkspaceAuth) sengaja tidak ikut diekspor.
export async function GET() {
  const [projects, tasks, goals, habits, habitLogs, focusSessions, notes] = await Promise.all([
    prisma.project.findMany(), prisma.task.findMany(), prisma.goal.findMany(), prisma.habit.findMany(),
    prisma.habitLog.findMany(), prisma.focusSession.findMany(), prisma.note.findMany(),
  ]);
  const body = JSON.stringify({ app: "Personal Productivity Hub", exportedAt: new Date().toISOString(), timezone: "Asia/Jakarta",
    data: { projects, tasks, goals, habits, habitLogs, focusSessions, notes } }, null, 2);
  return new Response(body, { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="pph-backup-${todayKey()}.json"` } });
}
