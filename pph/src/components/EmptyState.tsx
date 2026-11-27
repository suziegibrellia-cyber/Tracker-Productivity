import { Sparkles } from "lucide-react";
export default function EmptyState({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="card text-center py-20 max-w-xl mx-auto">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-lav-light grid place-items-center text-lav-deep mb-4"><Sparkles /></div>
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <p className="text-mute">{desc}</p>
    </div>
  );
}
