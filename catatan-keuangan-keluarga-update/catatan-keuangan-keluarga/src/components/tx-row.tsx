"use client";

import { fd, fmt, gm, cap } from "@/lib/format";
import { nameOf } from "@/lib/calc";
import type { State, Tx } from "@/lib/types";
import { DeleteButton, cx } from "./ui";

export function TxRow({ id, t, S, onDelete }: { id: string; t: Tx; S: State; onDelete: (id: string) => void }) {
  let title: string, sub: string, sign = "", tone = "text-muted";

  if (t.t === "in" || t.t === "out") {
    title = t.note || t.cat || "Pemasukan";
    sub = [t.pk ? nameOf(S.pk, t.pk) : "", nameOf(S.acc, t.acc)].filter(Boolean).join(" · ");
    sign = t.t === "in" ? "+" : "−";
    tone = t.t === "in" ? "text-pos" : "text-neg";
  } else if (t.t === "mv2") {
    title = t.note || "Pindah";
    sub = `${nameOf(S.pk, t.pk)} · ${nameOf(S.acc, t.acc)} → ${nameOf(S.pk, t.tp)} · ${nameOf(S.acc, t.to)}`;
  } else if (t.t === "tf") {
    title = t.note || "Pindah akun";
    sub = `${nameOf(S.acc, t.acc)} → ${nameOf(S.acc, t.to)}`;
  } else if (t.t === "mv") {
    title = t.note || "Pindah kantong";
    sub = `${nameOf(S.pk, t.pk)} → ${nameOf(S.pk, t.to)}`;
  } else {
    const buy = t.t === "gb";
    title = `${buy ? "Beli" : "Jual"} emas ${gm(t.g || 0)} g`;
    sub = buy
      ? (t.acc ? `${nameOf(S.acc, t.acc)} → ` : "") + nameOf(S.acc, t.to)
      : `${nameOf(S.acc, t.acc)} → ${nameOf(S.acc, t.to)}`;
  }

  const who = cap(t.by);
  return (
    <div className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink">{title}</p>
        <p className="truncate text-[13px] text-muted">
          {fd(t.date)} · {sub}{who ? ` · ${who}` : ""}
        </p>
      </div>
      <p className={cx("whitespace-nowrap font-display text-base font-semibold", tone)}>
        {sign}{t.amt ? fmt(t.amt) : ""}
      </p>
      <DeleteButton onConfirm={() => onDelete(id)} />
    </div>
  );
}
