"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { Check, CircleAlert, Equal, X } from "lucide-react";
import { evalExpr } from "@/lib/expr";
import { fmt, rp } from "@/lib/format";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

export const inputCls =
  "mt-1.5 w-full rounded-2xl border-2 border-line bg-bg px-4 py-2.5 text-base text-ink placeholder:text-muted/60 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";
export const labelCls = "mt-4 block text-[13px] font-medium text-muted";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx("rounded-3xl border-2 border-line bg-surface p-4 shadow-soft", className)}>{children}</section>;
}

export function SectionTitle({ children, guide }: { children: ReactNode; guide?: string }) {
  return (
    <h2 className="mb-2 mt-7 flex items-center gap-2 font-display text-[17px] font-semibold text-ink">
      {children}
      {guide && (
        <Link href={`/panduan#${guide}`} aria-label="Baca panduan bagian ini" title="Baca panduan" className="text-muted transition hover:text-brand">
          <CircleAlert size={16} aria-hidden />
        </Link>
      )}
    </h2>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-4 text-center text-sm text-muted">{children}</p>;
}

export function Button({
  variant = "primary", size = "md", className, ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline"; size?: "md" | "sm" }) {
  return (
    <button
      {...p}
      className={cx(
        "rounded-full font-semibold shadow-soft transition active:scale-[.99] disabled:opacity-50",
        size === "md" ? "mt-5 w-full px-4 py-3 text-base" : "mt-2 px-4 py-2 text-sm",
        variant === "primary"
          ? "bg-brand text-brand-fg hover:opacity-90"
          : "border border-line bg-surface text-ink hover:bg-bg",
        className
      )}
    />
  );
}

export function Segmented<T extends string>({
  value, onChange, options,
}: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div role="tablist" className="mb-4 grid auto-cols-fr grid-flow-col gap-1 rounded-full border-2 border-line bg-surface p-1">
      {options.map(([k, l]) => (
        <button
          key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)}
          className={cx(
            "rounded-full py-2 text-sm font-semibold transition",
            value === k ? "bg-brand text-brand-fg" : "text-muted hover:text-ink"
          )}
        >{l}</button>
      ))}
    </div>
  );
}

export function Chip({
  on, className, ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) {
  return (
    <button
      type="button" {...p}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm transition",
        on ? "border-brand bg-brand/15 font-semibold text-brand" : "border-line bg-surface text-ink hover:border-brand/50",
        className
      )}
    />
  );
}

export function Select({
  value, onChange, options, none, id,
}: { value: string; onChange: (v: string) => void; options: { id: string; name: string }[]; none?: string; id?: string }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
      {none && <option value="">{none}</option>}
      {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select>
  );
}

type MoneyProps = {
  value: string;
  onChange: (digits: string) => void;
  /** Dipanggil dengan hasil rumus (default: onChange(String(hasil))). */
  onFormula?: (n: number) => void;
  /** Dipanggil saat fokus keluar tanpa mode rumus. */
  onPlainBlur?: () => void;
  className?: string;
  wrapperClassName?: string;
  placeholder?: string;
  id?: string;
  autoFocus?: boolean;
  "aria-label"?: string;
};

/**
 * Input rupiah. Ketik angka biasa, atau mulai dengan "=" (atau ketuk tombol =) untuk menulis rumus,
 * mis. =1000000-300000. Enter atau pindah kolom untuk memakai hasilnya.
 */
export function MoneyInput({
  value, onChange, onFormula, onPlainBlur, className, wrapperClassName, ...p
}: MoneyProps) {
  const [fx, setFx] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const res = fx === null ? null : evalExpr(fx);
  const ok = res !== null && res >= 0;

  function finish() {
    if (fx === null) return;
    if (ok) {
      const n = Math.round(res as number);
      if (onFormula) onFormula(n); else onChange(String(n));
    }
    setFx(null);
  }

  function openFormula() {
    setFx(value ? `=${value}` : "=");
    requestAnimationFrame(() => {
      const el = ref.current;
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
  }

  return (
    <div className={wrapperClassName}>
      <div className="relative">
        <input
          {...p} ref={ref} autoComplete="off"
          inputMode={fx !== null ? "text" : "numeric"}
          value={fx !== null ? fx : value ? fmt(+value) : ""}
          onChange={(e) => {
            const v = e.target.value;
            if (v.trimStart().startsWith("=")) setFx(v.trimStart());
            else { setFx(null); onChange(v.replace(/\D/g, "")); }
          }}
          onBlur={() => (fx !== null ? finish() : onPlainBlur?.())}
          onKeyDown={(e) => { if (e.key !== "Enter") return; e.preventDefault(); if (fx !== null) finish(); else (e.target as HTMLInputElement).blur(); }}
          className={cx(inputCls, "pr-12", className)}
        />
        <button
          type="button"
          aria-label={fx !== null ? "Pakai hasil rumus" : "Tulis rumus"}
          title={fx !== null ? "Pakai hasil" : "Tulis rumus, mis. =1000000-300000"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => (fx !== null ? finish() : openFormula())}
          className={cx(
            "absolute bottom-[5px] right-[5px] grid size-9 place-items-center rounded-2xl border transition",
            fx !== null ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-muted hover:text-ink"
          )}
        >
          {fx !== null ? <Check size={16} aria-hidden /> : <Equal size={16} aria-hidden />}
        </button>
      </div>
      {fx !== null && (
        <p className={cx("mt-1.5 text-[13px]", res === null || !ok ? "text-muted" : "font-medium text-ink")} aria-live="polite">
          {res === null ? "Rumus belum lengkap" : !ok ? "Hasil minus tidak bisa dipakai" : `= ${rp(res)} · Enter untuk pakai`}
        </p>
      )}
    </div>
  );
}

/** Input rupiah yang baru menyimpan saat fokus keluar (hemat tulis ke database). Mendukung rumus. */
export function CommitMoneyInput({
  value, onCommit, ...p
}: { value: number; onCommit: (n: number) => void; className?: string; wrapperClassName?: string; placeholder?: string; id?: string; "aria-label"?: string }) {
  const [v, setV] = useState(value ? String(value) : "");
  useEffect(() => setV(value ? String(value) : ""), [value]);
  return (
    <MoneyInput
      {...p} value={v} onChange={setV}
      onFormula={(n) => { setV(String(n)); if (n !== value) onCommit(n); }}
      onPlainBlur={() => { const n = +v || 0; if (n !== value) onCommit(n); }}
    />
  );
}

/** Tombol hapus dua tahap: ketuk sekali untuk konfirmasi, otomatis batal setelah 3 detik. */
export function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button" aria-label={armed ? "Konfirmasi hapus" : "Hapus"}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={cx(
        "shrink-0 rounded-full px-2 py-1 text-xs font-semibold transition",
        armed ? "bg-neg text-white" : "text-muted hover:text-ink"
      )}
    >
      {armed ? "Hapus?" : <X size={16} aria-hidden />}
    </button>
  );
}

const TONES = { pos: "bg-pos", warn: "bg-warn", neg: "bg-neg", brand: "bg-brand/60" } as const;

export function ProgressBar({
  ratio, over, tone,
}: { ratio: number; over?: boolean; tone?: keyof typeof TONES }) {
  const t = tone ?? (over ? "neg" : "pos");
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
      <div className={cx("h-full", TONES[t])} style={{ width: `${Math.max(0, Math.min(100, ratio * 100))}%` }} />
    </div>
  );
}
