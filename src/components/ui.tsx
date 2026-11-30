"use client";

import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";
import { fmt } from "@/lib/format";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

export const inputCls =
  "mt-1.5 w-full rounded-md border border-line bg-bg px-3 py-2.5 text-base text-ink placeholder:text-muted/60 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";
export const labelCls = "mt-4 block text-[13px] font-medium text-muted";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx("rounded-lg border border-line bg-surface p-4", className)}>{children}</section>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 mt-7 font-display text-[17px] font-semibold text-ink">{children}</h2>;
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
        "rounded-md font-semibold transition active:scale-[.99] disabled:opacity-50",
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
    <div role="tablist" className="mb-4 grid auto-cols-fr grid-flow-col gap-1 rounded-lg border border-line bg-surface p-1">
      {options.map(([k, l]) => (
        <button
          key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)}
          className={cx(
            "rounded-md py-2 text-sm font-semibold transition",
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
        "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition",
        on ? "border-brand bg-brand text-brand-fg" : "border-line bg-bg text-ink hover:border-muted",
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

/** Input rupiah terkontrol; menyimpan angka mentah (string digit) dan menampilkan format ribuan. */
export function MoneyInput({
  value, onChange, className, ...p
}: { value: string; onChange: (digits: string) => void; className?: string; placeholder?: string; id?: string }) {
  return (
    <input
      {...p} inputMode="numeric" autoComplete="off"
      value={value ? fmt(+value) : ""}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      className={cx(inputCls, className)}
    />
  );
}

/** Input rupiah yang baru menyimpan saat fokus keluar (hemat tulis ke database). */
export function CommitMoneyInput({
  value, onCommit, className, ...p
}: { value: number; onCommit: (n: number) => void; className?: string; placeholder?: string; id?: string; "aria-label"?: string }) {
  const [v, setV] = useState(value ? String(value) : "");
  useEffect(() => setV(value ? String(value) : ""), [value]);
  return (
    <input
      {...p} inputMode="numeric" autoComplete="off"
      value={v ? fmt(+v) : ""}
      onChange={(e) => setV(e.target.value.replace(/\D/g, ""))}
      onBlur={() => { const n = +v || 0; if (n !== value) onCommit(n); }}
      className={cx(inputCls, className)}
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
        "shrink-0 rounded-md px-2 py-1 text-xs font-semibold transition",
        armed ? "bg-neg text-white" : "text-muted hover:text-ink"
      )}
    >
      {armed ? "Hapus?" : <X size={16} aria-hidden />}
    </button>
  );
}

export function ProgressBar({ ratio, over }: { ratio: number; over?: boolean }) {
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-sm bg-line">
      <div
        className={cx("h-full", over ? "bg-neg" : "bg-pos")}
        style={{ width: `${Math.max(0, Math.min(100, ratio * 100))}%` }}
      />
    </div>
  );
}
