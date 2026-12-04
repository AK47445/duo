"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ClipboardCheck,
  ListChecks,
  DollarSign,
  BadgeCheck,
  Bot,
  FileText,
  Settings,
  ShieldHalf,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { navItems } from "@/lib/demo-data";

const icons = [
  LayoutDashboard,
  ClipboardCheck,
  ListChecks,
  DollarSign,
  BadgeCheck,
  Bot,
  FileText,
  Settings,
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-white/10 bg-[#0b1426] transition-[width] duration-200 ${
        collapsed ? "w-[68px]" : "w-60"
      }`}
    >
      <div className="flex h-16 items-center gap-2 px-4">
        <ShieldHalf className="h-7 w-7 shrink-0 text-cyan-400" />
        {!collapsed && (
          <div className="leading-tight">
            <p className="font-semibold text-white">RiskLens AI</p>
            <p className="text-[11px] text-slate-400">Cyber risk management</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-2 py-4">
        {navItems.map((item, i) => {
          const Icon = icons[i];
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-cyan-500/15 text-cyan-300"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        className="m-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-slate-200"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <PanelLeftOpen className="h-[18px] w-[18px]" />
        ) : (
          <>
            <PanelLeftClose className="h-[18px] w-[18px]" />
            <span>Collapse</span>
          </>
        )}
      </button>
    </aside>
  );
}
