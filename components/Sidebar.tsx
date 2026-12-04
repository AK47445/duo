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
import AccountChip from "@/components/auth/AccountChip";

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
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-line bg-paper transition-[width] duration-200 print:hidden ${
        collapsed ? "w-[68px]" : "w-60"
      }`}
    >
      <Link href="/" className="flex h-16 items-center gap-2 border-b border-line px-5" title="Back to home">
        <ShieldHalf className="h-5 w-5 shrink-0 text-ink" />
        {!collapsed && <span className="font-display text-lg font-bold tracking-[-0.02em] text-ink">RiskLens AI</span>}
      </Link>

      {!collapsed && <p className="eyebrow px-5 pt-6 pb-1">Workspace</p>}
      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {navItems.map((item, i) => {
          const Icon = icons[i];
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-md px-2.5 py-2 text-[14px] transition-colors ${
                active ? "bg-ink font-medium text-paper" : "text-muted hover:bg-sunken hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <AccountChip collapsed={collapsed} />

      <button
        onClick={() => setCollapsed((c) => !c)}
        className="m-3 flex items-center gap-3 rounded-md px-2.5 py-2 text-[13px] text-faint hover:bg-sunken hover:text-ink"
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
