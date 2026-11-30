import type { State, Tx } from "./types";

export const emptyState = (): State => ({
  acc: {}, pk: {}, tx: {}, debt: {}, cfg: { bud: {}, price: 0 },
});

/** Mengubah baris tabel `docs` (id -> data) menjadi state terstruktur. Prefix id sama dengan versi HTML lama. */
export function toState(docs: Record<string, any>): State {
  const S = emptyState();
  for (const k in docs) {
    const v = docs[k];
    if (k === "cfg") S.cfg = { bud: {}, price: 0, ...v };
    else if (k[0] === "a") S.acc[k] = v;
    else if (k[0] === "p") S.pk[k] = v;
    else if (k[0] === "t") S.tx[k] = v;
    else if (k[0] === "d") S.debt[k] = v;
  }
  return S;
}

export const sorted = <T extends { ts: number }>(o: Record<string, T>): [string, T][] =>
  Object.entries(o).sort((a, b) => a[1].ts - b[1].ts);

export const bankAccounts = (S: State) => sorted(S.acc).filter(([, x]) => x.kind !== "emas");
export const goldAccounts = (S: State) => sorted(S.acc).filter(([, x]) => x.kind === "emas");

export function balances(S: State) {
  const a: Record<string, number> = {};
  const p: Record<string, number> = {};
  for (const k in S.acc) a[k] = 0;
  for (const k in S.pk) p[k] = 0;
  const add = (o: Record<string, number>, k: string | undefined, v: number) => {
    if (k !== undefined && k in o) o[k] += v;
  };
  for (const k in S.tx) {
    const t = S.tx[k];
    const m = +t.amt || 0;
    const g = +(t.g || 0);
    switch (t.t) {
      case "in": add(a, t.acc, m); add(p, t.pk, m); break;
      case "out": add(a, t.acc, -m); add(p, t.pk, -m); break;
      case "tf": add(a, t.acc, -m); add(a, t.to, m); break;
      case "mv": add(p, t.pk, -m); add(p, t.to, m); break;
      case "gb": add(a, t.acc, -m); add(a, t.to, g); break;
      case "gs": add(a, t.acc, -g); add(a, t.to, m); break;
    }
  }
  return { a, p };
}

export const sortedTx = (S: State): [string, Tx][] =>
  Object.entries(S.tx).sort(
    (x, y) => y[1].date.localeCompare(x[1].date) || y[1].ts - x[1].ts
  );

/** Catatan yang paling sering dipakai, untuk chip isi-cepat. */
export function frequentNotes(S: State, type: "in" | "out") {
  const m: Record<string, { n: string; c: number; last: Tx }> = {};
  for (const k in S.tx) {
    const x = S.tx[k];
    if (x.t !== type || !x.note || x.cat === "Saldo awal" || x.cat === "Koreksi") continue;
    const key = x.note.toLowerCase();
    if (!m[key]) m[key] = { n: x.note, c: 0, last: x };
    m[key].c++;
    if (x.ts > m[key].last.ts) m[key].last = x;
  }
  return Object.values(m).sort((a, b) => b.c - a.c).slice(0, 6);
}

export function monthSummary(S: State, month: string) {
  let income = 0, expense = 0;
  const byCat: Record<string, number> = {};
  for (const k in S.tx) {
    const t = S.tx[k];
    if (t.date.slice(0, 7) !== month || t.cat === "Koreksi" || t.cat === "Saldo awal") continue;
    if (t.t === "in") income += t.amt;
    else if (t.t === "out") {
      expense += t.amt;
      byCat[t.cat || "Lainnya"] = (byCat[t.cat || "Lainnya"] || 0) + t.amt;
    }
  }
  return { income, expense, byCat };
}

export const nameOf = (o: Record<string, { name: string }>, k?: string) =>
  k && o[k] ? o[k].name : "?";


/** Pengeluaran per hari untuk satu bulan (indeks 0 = tanggal 1). */
export function dailyExpense(S: State, month: string): number[] {
  const [y, m] = month.split("-").map(Number);
  const days = new Date(y, m, 0).getDate();
  const arr: number[] = Array(days).fill(0);
  for (const k in S.tx) {
    const t = S.tx[k];
    if (t.t !== "out" || t.date.slice(0, 7) !== month || t.cat === "Koreksi" || t.cat === "Saldo awal") continue;
    const d = +t.date.slice(8, 10);
    if (d >= 1 && d <= days) arr[d - 1] += t.amt;
  }
  return arr;
}

/** Daftar n bulan terakhir (format YYYY-MM), berakhir di bulan `from`. */
export function lastMonths(n: number, from: string): string[] {
  const [y, m] = from.split("-").map(Number);
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

export type BudgetLevel = "ok" | "near" | "over";
export interface BudgetRow {
  name: string;
  spent: number;
  limit: number;
  ratio: number;
  level: BudgetLevel;
  projected: number;
  paceOver: boolean;
}

/** Status tiap kategori yang punya batas: aman (<80%), mendekati (>=80%), lewat (>100%), dan proyeksi akhir bulan. */
export function budgetRows(
  S: State, byCat: Record<string, number>, dayOfMonth: number, daysInMonth: number
): BudgetRow[] {
  const rows: BudgetRow[] = [];
  for (const name in S.cfg.bud) {
    const limit = +S.cfg.bud[name] || 0;
    if (!limit) continue;
    const spent = byCat[name] || 0;
    const ratio = spent / limit;
    const level: BudgetLevel = ratio > 1 ? "over" : ratio >= 0.8 ? "near" : "ok";
    const projected = dayOfMonth > 0 ? (spent / dayOfMonth) * daysInMonth : spent;
    rows.push({ name, spent, limit, ratio, level, projected, paceOver: level === "ok" && dayOfMonth >= 5 && projected > limit });
  }
  return rows;
}
