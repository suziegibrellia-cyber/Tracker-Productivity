"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [pw, setPw] = useState(""); const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => { fetch("/api/auth/status").then(r => r.json()).then(d => setConfigured(d.configured)); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const res = await fetch(configured ? "/api/auth/login" : "/api/auth/setup", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, confirm }) });
    const d = await res.json(); setBusy(false);
    if (!res.ok) return setErr(d.error || "Terjadi kesalahan.");
    router.replace("/overview"); router.refresh();
  }
  if (configured === null) return <main className="min-h-screen grid place-items-center text-mute">Memuat…</main>;

  return (
    <main className="min-h-screen grid place-items-center p-6 bg-gradient-to-b from-lav-soft to-soft">
      <form onSubmit={submit} className="card w-full max-w-md space-y-5 p-8">
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-lav-light grid place-items-center text-lav-deep"><Sparkles /></div>
          <h1 className="text-2xl font-semibold">{configured ? "Welcome Back" : "Set Master Password"}</h1>
          <p className="text-sm text-mute">Organize Your Life. Create Your Growth.</p>
        </div>
        <div className="relative">
          <input className="input pr-12" type={show ? "text" : "password"} placeholder={configured ? "Enter Your Password" : "Password (min. 8 karakter)"}
            value={pw} onChange={e => setPw(e.target.value)} required />
          <button type="button" onClick={() => setShow(!show)} aria-label="Show/Hide Password" className="absolute right-3 top-3.5 text-mute">
            {show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
        </div>
        {!configured && <input className="input" type={show ? "text" : "password"} placeholder="Konfirmasi password" value={confirm} onChange={e => setConfirm(e.target.value)} required />}
        {err && <p className="text-sm text-lav-deep bg-lav-soft rounded-xl px-4 py-2">{err}</p>}
        <button className="btn w-full" disabled={busy}>{configured ? "Unlock My Workspace" : "Set Password & Masuk"}</button>
      </form>
    </main>
  );
}
