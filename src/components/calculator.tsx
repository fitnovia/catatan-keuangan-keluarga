"use client";

import { useEffect, useMemo, useState } from "react";
import { Delete, X } from "lucide-react";
import { evalExpr } from "@/lib/expr";
import { useStore } from "@/providers/store-provider";
import { cx } from "./ui";

const showNum = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6 }).format(n);
const toExpr = (n: number) => String(n).replace(".", ",");

const KEYS: { k: string; label: string; kind: "num" | "op" | "fn" }[] = [
  { k: "C", label: "C", kind: "fn" }, { k: "⌫", label: "", kind: "fn" }, { k: "%", label: "%", kind: "op" }, { k: "÷", label: "÷", kind: "op" },
  { k: "7", label: "7", kind: "num" }, { k: "8", label: "8", kind: "num" }, { k: "9", label: "9", kind: "num" }, { k: "×", label: "×", kind: "op" },
  { k: "4", label: "4", kind: "num" }, { k: "5", label: "5", kind: "num" }, { k: "6", label: "6", kind: "num" }, { k: "−", label: "−", kind: "op" },
  { k: "1", label: "1", kind: "num" }, { k: "2", label: "2", kind: "num" }, { k: "3", label: "3", kind: "num" }, { k: "+", label: "+", kind: "op" },
  { k: "0", label: "0", kind: "num" }, { k: "00", label: "00", kind: "num" }, { k: ",", label: ",", kind: "num" }, { k: "=", label: "=", kind: "op" },
];

export function CalculatorSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useStore();
  const [expr, setExpr] = useState("");
  const res = useMemo(() => (expr ? evalExpr(expr) : null), [expr]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function press(k: string) {
    if (k === "C") return setExpr("");
    if (k === "⌫") return setExpr((e) => e.slice(0, -1));
    if (k === "=") { if (res !== null) setExpr(toExpr(res)); return; }
    setExpr((e) => e + k);
  }

  async function copy() {
    if (res === null) return;
    try {
      await navigator.clipboard.writeText(String(Math.round(res * 100) / 100));
      toast("Hasil disalin. Tempel di kolom jumlah.");
    } catch {
      toast("Tidak bisa menyalin otomatis");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={onClose}>
      <div
        role="dialog" aria-modal="true" aria-label="Kalkulator"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-t-xl border border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:rounded-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Kalkulator</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-md p-1.5 text-muted hover:text-ink"><X size={20} /></button>
        </div>

        <input
          autoFocus value={expr} onChange={(e) => setExpr(e.target.value)} inputMode="none" autoComplete="off"
          placeholder="mis. 1000000-300000" aria-label="Rumus"
          className="mt-3 w-full rounded-md border border-line bg-bg px-3 py-2.5 text-right text-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <p className="mt-2 min-h-[2.75rem] break-all text-right font-display text-4xl font-bold leading-tight" aria-live="polite">
          {res !== null ? showNum(res) : expr ? <span className="text-muted">…</span> : "0"}
        </p>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {KEYS.map(({ k, label, kind }) => (
            <button
              key={k} onClick={() => press(k)} aria-label={k === "⌫" ? "Hapus satu" : undefined}
              className={cx(
                "grid h-12 place-items-center rounded-md border text-xl font-semibold transition active:scale-95",
                kind === "num" && "border-line bg-bg text-ink",
                kind === "fn" && "border-line bg-surface text-muted",
                kind === "op" && (k === "=" ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-brand")
              )}
            >
              {k === "⌫" ? <Delete size={20} aria-hidden /> : label}
            </button>
          ))}
        </div>

        <button
          onClick={copy} disabled={res === null}
          className="mt-3 w-full rounded-md border border-line bg-surface py-2.5 text-sm font-semibold text-ink transition hover:bg-bg disabled:opacity-40"
        >
          Salin hasil
        </button>
      </div>
    </div>
  );
}
