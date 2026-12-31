"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, CircleAlert, History, LogOut, PenLine, Receipt, Wallet } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import { cx } from "./ui";
import { useState, type ReactNode } from "react";
import { CalculatorSheet } from "./calculator";

const NAV = [
  { href: "/catat", label: "Catat", icon: PenLine },
  { href: "/saldo", label: "Dompet", icon: Wallet },
  { href: "/riwayat", label: "Riwayat", icon: History },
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
        <p className="font-display text-xl font-bold tracking-tight text-ink">Dompet Keluarga 🌷</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href} href={href}
              aria-current={path.startsWith(href) ? "page" : undefined}
              className={cx(
                "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-medium transition",
                path.startsWith(href) ? "bg-brand text-brand-fg" : "text-muted hover:bg-bg hover:text-ink"
              )}
            >
              <Icon size={18} aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => setCalc(true)}
          className="mb-1 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-medium text-muted transition hover:bg-bg hover:text-ink"
        >
          <Calculator size={18} aria-hidden /> Kalkulator
        </button>
        <Link
          href="/panduan"
          className={cx(
            "mb-1 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-medium transition",
            onGuide ? "bg-brand text-brand-fg" : "text-muted hover:bg-bg hover:text-ink"
          )}
        >
          <CircleAlert size={18} aria-hidden /> Panduan
        </Link>
        <button onClick={signOut} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-medium text-muted transition hover:bg-bg hover:text-ink">
          <LogOut size={18} aria-hidden /> Keluar
        </button>
      </aside>

      <main className="mx-auto max-w-xl px-4 pb-32 pt-[max(1.25rem,env(safe-area-inset-top))] md:max-w-2xl md:pb-12 md:pt-8">
        <header className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm text-muted">Halo, {displayName || "…"}</p>
            <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink">{title}</h1>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <button onClick={() => setCalc(true)} aria-label="Kalkulator" title="Kalkulator" className="rounded-2xl p-2 text-muted hover:text-ink">
              <Calculator size={21} />
            </button>
            <Link
              href="/panduan" aria-label="Panduan penggunaan" title="Panduan"
              className={cx("rounded-2xl p-2 hover:text-ink", onGuide ? "text-brand" : "text-muted")}
            >
              <CircleAlert size={22} />
            </Link>
            <button onClick={signOut} aria-label="Keluar" className="rounded-2xl p-2 text-muted hover:text-ink">
              <LogOut size={20} />
            </button>
          </div>
        </header>
        {children}
      </main>

      <CalculatorSheet open={calc} onClose={() => setCalc(false)} />

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex rounded-full border-2 border-line bg-surface p-1.5 shadow-soft md:hidden">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = path.startsWith(href);
          return (
            <Link
              key={href} href={href} aria-current={on ? "page" : undefined}
              className={cx("flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-semibold", on ? "bg-brand/15 text-brand" : "text-muted")}
            >
              <Icon size={21} strokeWidth={on ? 2.4 : 1.8} aria-hidden /> {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
