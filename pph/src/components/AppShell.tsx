"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import CaptureModal from "./CaptureModal";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter(); const [open, setOpen] = useState(false); const [n, setN] = useState(0);
  return (
    <div className="flex min-h-screen">
      <Sidebar onCapture={() => setOpen(true)} />
      {/* key berubah setelah capture agar halaman klien memuat ulang datanya */}
      <main key={n} className="flex-1 min-w-0 p-6 pt-16 lg:pt-10 lg:px-12 max-w-7xl mx-auto w-full">{children}</main>
      {open && <CaptureModal onClose={() => setOpen(false)} onSaved={() => { setOpen(false); setN(n + 1); router.refresh(); }} />}
    </div>
  );
}
