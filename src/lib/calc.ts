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

export const cellKey = (pk: string, acc: string) => `${pk}|${acc}`;

/** a = total per akun, p = total per kantong, cell = isi tiap pasangan kantong x akun. */
export function balances(S: State) {
  const a: Record<string, number> = {};
  const p: Record<string, number> = {};
  const cell: Record<string, number> = {};
  for (const k in S.acc) a[k] = 0;
  for (const k in S.pk) p[k] = 0;
  const add = (o: Record<string, number>, k: string | undefined, v: number) => {
    if (k !== undefined && k in o) o[k] += v;
  };
  const c = (pk: string | undefined, acc: string | undefined, v: number) => {
    if (pk && acc && pk in p && acc in a) cell[cellKey(pk, acc)] = (cell[cellKey(pk, acc)] || 0) + v;
  };
  for (const k in S.tx) {
    const t = S.tx[k];
    const m = +t.amt || 0;
    const g = +(t.g || 0);
    switch (t.t) {
      case "in": add(a, t.acc, m); add(p, t.pk, m); c(t.pk, t.acc, m); break;
      case "out": add(a, t.acc, -m); add(p, t.pk, -m); c(t.pk, t.acc, -m); break;
      case "mv2": add(a, t.acc, -m); add(a, t.to, m); add(p, t.pk, -m); add(p, t.tp, m); c(t.pk, t.acc, -m); c(t.tp, t.to, m); break;
      case "tf": add(a, t.acc, -m); add(a, t.to, m); break;
      case "mv": add(p, t.pk, -m); add(p, t.to, m); break;
      case "gb": add(a, t.acc, -m); add(a, t.to, g); break;
      case "gs": add(a, t.acc, -g); add(a, t.to, m); break;
    }
  }
  return { a, p, cell };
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
    if (x.t !== type || !x.note || x.note.startsWith("Atur ") || x.cat === "Saldo awal" || x.cat === "Koreksi") continue;
    const key = x.note.toLowerCase();
    if (!m[key]) m[key] = { n: x.note, c: 0, last: x };
    m[key].c++;
    if (x.ts > m[key].last.ts) m[key].last = x;
  }
  return Object.values(m).sort((a, b) => b.c - a.c).slice(0, 6);
}

export const nameOf = (o: Record<string, { name: string }>, k?: string) =>
  k && o[k] ? o[k].name : "?";

