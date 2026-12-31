import { Coins, Banknote, Landmark, type LucideIcon } from "lucide-react";
import type { AccKind } from "./types";

export const POCKET_SUGGESTIONS = [
  "Uang makan", "Tabungan rumah", "Uang anak", "Uang risiko", "Tabungan pribadi",
];

export const KIND_ICON: Record<AccKind, LucideIcon> = {
  bank: Landmark,
  cash: Banknote,
  emas: Coins,
};
