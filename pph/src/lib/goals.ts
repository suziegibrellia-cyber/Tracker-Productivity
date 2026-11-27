export const GOAL_TYPES = ["DAILY", "WEEKLY", "MONTHLY", "YEARLY", "LONG_TERM", "LIFE"] as const;
export const GOAL_LABEL: Record<string, string> = { DAILY: "Daily", WEEKLY: "Weekly", MONTHLY: "Monthly", YEARLY: "Yearly", LONG_TERM: "Long-Term", LIFE: "Life" };
const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
export function parseGoal(b: Record<string, unknown>, partial = false) {
  const data: Record<string, unknown> = {}; const has = (k: string) => !partial || k in b;
  if (has("title")) { if (!s(b.title)) throw new Error("Title wajib diisi."); data.title = s(b.title); }
  if (has("type")) { if (!GOAL_TYPES.includes(b.type as never)) throw new Error("Tipe goal tidak valid."); data.type = b.type; }
  if (has("target")) { const t = Number(b.target); if (!(t > 0)) throw new Error("Target harus lebih dari 0."); data.target = t; }
  if (has("current")) { const c = Number(b.current ?? 0); if (!(c >= 0)) throw new Error("Progress tidak valid."); data.current = c; }
  if (has("unit")) data.unit = s(b.unit);
  if (has("deadline")) data.deadline = b.deadline ? new Date(String(b.deadline)) : null;
  return data;
}
