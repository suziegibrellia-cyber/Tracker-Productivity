"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Lock, PanelLeftClose, PanelLeftOpen, Menu, X } from "lucide-react";
import { NAV } from "./nav";

export default function Sidebar({ onCapture }: { onCapture?: () => void }) {
  const path = usePathname(); const router = useRouter();
  const [collapsed, setCollapsed] = useState(false); const [open, setOpen] = useState(false);
  async function lock() { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/login"); router.refresh(); }

  return (
    <>
      <button className="lg:hidden fixed top-4 left-4 z-40 p-2 rounded-xl bg-white shadow-soft" onClick={() => setOpen(true)} aria-label="Menu"><Menu size={20} /></button>
      {open && <div className="lg:hidden fixed inset-0 bg-ink/20 z-40" onClick={() => setOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen z-50 bg-white border-r border-line flex flex-col p-4 transition-all
        ${collapsed ? "lg:w-20" : "lg:w-72"} w-72 ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex items-center justify-between mb-5">
          {!collapsed && <div><p className="font-semibold text-lav-deep leading-tight">Personal Productivity Hub</p></div>}
          <button className="hidden lg:block text-mute" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse">{collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}</button>
          <button className="lg:hidden text-mute" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        <button onClick={onCapture} title="Quick Capture" className="btn flex items-center justify-center gap-2 mb-4"><Plus size={18} />{!collapsed && "Quick Capture"}</button>
        <nav className="flex-1 overflow-y-auto space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path.startsWith(href);
            return (
              <Link key={href} href={href} title={label} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-lav-light text-lav-deep font-medium" : "text-mute hover:bg-lav-soft"} ${collapsed ? "lg:justify-center" : ""}`}>
                <Icon size={20} />{!collapsed && <span>{label}</span>}
              </Link>);
          })}
        </nav>
        <button onClick={lock} title="Lock Workspace" className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-mute hover:bg-lav-soft ${collapsed ? "lg:justify-center" : ""}`}>
          <Lock size={20} />{!collapsed && "Lock Workspace"}</button>
      </aside>
    </>
  );
}
