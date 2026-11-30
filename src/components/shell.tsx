"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LogOut, PenLine, Receipt, Wallet } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import { cx } from "./ui";
import type { ReactNode } from "react";

const NAV = [
  { href: "/catat", label: "Catat", icon: PenLine },
  { href: "/saldo", label: "Saldo", icon: Wallet },
  { href: "/ringkasan", label: "Ringkasan", icon: BarChart3 },
  { href: "/hutang", label: "Hutang", icon: Receipt },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "";
  const { displayName, signOut } = useStore();
  const current = NAV.find((n) => path.startsWith(n.href));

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
        <button onClick={signOut} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium text-muted transition hover:bg-bg hover:text-ink">
          <LogOut size={18} aria-hidden /> Keluar
        </button>
      </aside>

      <main className="mx-auto max-w-xl px-4 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))] md:max-w-2xl md:pb-12 md:pt-8">
        <header className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm text-muted">Halo, {displayName || "…"}</p>
            <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink">
              {current?.label}
            </h1>
          </div>
          <button onClick={signOut} aria-label="Keluar" className="rounded-md p-2 text-muted hover:text-ink md:hidden">
            <LogOut size={20} />
          </button>
        </header>
        {children}
      </main>

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom,0px)] md:hidden">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = path.startsWith(href);
          return (
            <Link
              key={href} href={href} aria-current={on ? "page" : undefined}
              className={cx("flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium", on ? "text-brand" : "text-muted")}
            >
              <Icon size={21} strokeWidth={on ? 2.4 : 1.8} aria-hidden /> {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
