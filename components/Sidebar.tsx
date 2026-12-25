"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import { navItems } from "@/lib/demo-data";
import AccountChip from "@/components/auth/AccountChip";
import CompanySwitcher from "@/components/auth/CompanySwitcher";
import ThemeToggle from "@/components/theme/ThemeToggle";

const icons = [
  LayoutDashboard,
  ClipboardCheck,
  ListChecks,
  DollarSign,
  BadgeCheck,
  Bot,
  FileText,
  Settings,
  BookOpen,
];

function NavLinks({ pathname, collapsed }: { pathname: string; collapsed: boolean }) {
  return (
    <>
      {navItems.map((item, i) => {
        const Icon = icons[i];
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            title={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-md px-2.5 py-2 text-[14px] transition-colors ${
              active ? "bg-ink font-medium text-paper" : "text-muted hover:bg-sunken hover:text-ink"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}
    </>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the phone menu after navigating, and let Escape close it.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- route change closes the drawer
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const current = navItems.find((n) => pathname.startsWith(n.href));

  return (
    <>
      {/* Phones and tablets: a top bar with a slide-in menu */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-line bg-paper/90 px-4 backdrop-blur lg:hidden print:hidden">
        <button
          type="button"
          data-tour="nav-mobile"
          onClick={() => setMenuOpen(true)}
          className="-ml-1.5 rounded-md p-1.5 text-ink hover:bg-sunken"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="flex items-center gap-2" title="Back to home">
          <ShieldHalf className="h-5 w-5 text-ink" />
          <span className="font-display text-base font-bold tracking-[-0.02em] text-ink">Breachmeter</span>
        </Link>
        {current && <span className="truncate text-sm text-faint">/ {current.label}</span>}
        <ThemeToggle className="ml-auto p-2" />
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <div id="mobile-nav" className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-paper shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-line px-5">
              <span className="flex items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-ink">
                <ShieldHalf className="h-5 w-5" /> Breachmeter
              </span>
              <button onClick={() => setMenuOpen(false)} className="rounded-md p-1.5 text-muted hover:bg-sunken" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="eyebrow px-5 pt-6 pb-1">Workspace</p>
            <CompanySwitcher collapsed={false} />
            <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
              <NavLinks pathname={pathname} collapsed={false} />
            </nav>
            <AccountChip collapsed={false} />
            <ThemeToggle label className="m-3 mt-0 px-2.5 py-2 text-[13px]" />
          </div>
        </div>
      )}

      {/* Desktop: the full sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-paper transition-[width] duration-200 lg:flex print:hidden ${
          collapsed ? "w-[68px]" : "w-60"
        }`}
      >
        <Link href="/" className="flex h-16 items-center gap-2 border-b border-line px-5" title="Back to home">
          <ShieldHalf className="h-5 w-5 shrink-0 text-ink" />
          {!collapsed && <span className="font-display text-lg font-bold tracking-[-0.02em] text-ink">Breachmeter</span>}
        </Link>

        {!collapsed && <p className="eyebrow px-5 pt-6 pb-1">Workspace</p>}
        <CompanySwitcher collapsed={collapsed} />
        <nav data-tour="nav" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          <NavLinks pathname={pathname} collapsed={collapsed} />
        </nav>

        <AccountChip collapsed={collapsed} />

        <div className={`m-3 flex gap-1 ${collapsed ? "flex-col" : "items-center"}`}>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex flex-1 items-center gap-3 rounded-md px-2.5 py-2 text-[13px] text-faint hover:bg-sunken hover:text-ink"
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
          <ThemeToggle className="px-2.5 py-2" />
        </div>
      </aside>
    </>
  );
}
