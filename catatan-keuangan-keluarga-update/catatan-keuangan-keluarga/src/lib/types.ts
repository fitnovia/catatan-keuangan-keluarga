export type AccKind = "bank" | "cash" | "emas";
export type TxType = "in" | "out" | "mv2" | "tf" | "mv" | "gb" | "gs";

export interface Account { name: string; kind: AccKind; ts: number }
export interface Pocket { name: string; ts: number }
export interface Tx {
  t: TxType;
  amt: number;
  g?: number;
  acc?: string;
  pk?: string;
  to?: string;
  tp?: string;
  cat?: string;
  note?: string;
  date: string;
  by: string;
  ts: number;
}
export interface Debt { name: string; total: number; paid: number; ts: number }
export interface Config { bud: Record<string, number>; price: number }

export interface State {
  acc: Record<string, Account>;
  pk: Record<string, Pocket>;
  tx: Record<string, Tx>;
  debt: Record<string, Debt>;
  cfg: Config;
}
