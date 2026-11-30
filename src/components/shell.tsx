"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Calculator, CircleAlert, LayoutDashboard, LogOut, PenLine, Receipt, Wallet } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import { cx } from "./ui";
import { useState, type ReactNode } from "react";
import { CalculatorSheet } from "./calculator";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/catat", label: "Catat", icon: PenLine },
  { href: "/saldo", label: "Saldo", icon: Wallet },
  { href: "/ringkasan", label: "Ringkasan", icon: BarChart3 },
  { href: "/hutang", label: "Hutang", icon: Receipt },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "";
  const { displayName, signOut } = useStore();
  const title = NAV.find((n) => path.startsWith(n.href))?.label ?? (path.startsWith("/panduan") ? "Panduan" : "");
  const onGuide = path.startsWith("/panduan");
  const [calc, setCalc] = useState(false);

  return (
    <div className="min-h-dvh md:pl-60">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-surface p-5 md:flex">
        <p className="font-display text-xl font-bold tracking-tight text-ink">Keuangan Keluarga</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href} href={href}
              aria-current={path.startsWith(href) ? "page" : undefined}
              className={cx(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium transition",
                path.startsWith(href) ? "bg-brand text-brand-fg" : "text-muted hover:bg-bg hover:text-ink"
              )}
            >
              <Icon size={18} aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => setCalc(true)}
          className="mb-1 flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium text-muted transition hover:bg-bg hover:text-ink"
        >
          <Calculator size={18} aria-hidden /> Kalkulator
        </button>
        <Link
          href="/panduan"
          className={cx(
            "mb-1 flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium transition",
            onGuide ? "bg-brand text-brand-fg" : "text-muted hover:bg-bg hover:text-ink"
          )}
        >
          <CircleAlert size={18} aria-hidden /> Panduan
        </Link>
        <button onClick={signOut} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium text-muted transition hover:bg-bg hover:text-ink">
          <LogOut size={18} aria-hidden /> Keluar
        </button>
      </aside>

      <main className="mx-auto max-w-xl px-4 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))] md:max-w-2xl md:pb-12 md:pt-8">
        <header className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm text-muted">Halo, {displayName || "…"}</p>
            <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink">{title}</h1>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <button onClick={() => setCalc(true)} aria-label="Kalkulator" title="Kalkulator" className="rounded-md p-2 text-muted hover:text-ink">
              <Calculator size={21} />
            </button>
            <Link
              href="/panduan" aria-label="Panduan penggunaan" title="Panduan"
              className={cx("rounded-md p-2 hover:text-ink", onGuide ? "text-brand" : "text-muted")}
            >
              <CircleAlert size={22} />
            </Link>
            <button onClick={signOut} aria-label="Keluar" className="rounded-md p-2 text-muted hover:text-ink">
              <LogOut size={20} />
            </button>
          </div>
        </header>
        {children}
      </main>

      <CalculatorSheet open={calc} onClose={() => setCalc(false)} />

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom,0px)] md:hidden">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = path.startsWith(href);
          return (
            <Link
              key={href} href={href} aria-current={on ? "page" : undefined}
              className={cx("flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium", on ? "text-brand" : "text-muted")}
            >
              <Icon size={21} strokeWidth={on ? 2.4 : 1.8} aria-hidden /> {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
