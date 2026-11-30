import {
  Baby, Bus, Coffee, Coins, Banknote, Handshake, HeartPulse, Home,
  Landmark, MoreHorizontal, ShoppingCart, Smartphone, Users, type LucideIcon,
} from "lucide-react";
import type { AccKind } from "./types";

export const CATS: { name: string; icon: LucideIcon }[] = [
  { name: "Makan & belanja", icon: ShoppingCart },
  { name: "Transport", icon: Bus },
  { name: "Pulsa & kuota", icon: Smartphone },
  { name: "Jajan", icon: Coffee },
  { name: "Anak", icon: Baby },
  { name: "Tagihan & cicilan", icon: Home },
  { name: "Keluarga", icon: Users },
  { name: "Arisan & sosial", icon: Handshake },
  { name: "Kesehatan", icon: HeartPulse },
  { name: "Lainnya", icon: MoreHorizontal },
];

export const POCKET_SUGGESTIONS = [
  "Uang makan", "Tabungan rumah", "Uang anak", "Uang risiko", "Tabungan pribadi",
];

export const KIND_ICON: Record<AccKind, LucideIcon> = {
  bank: Landmark,
  cash: Banknote,
  emas: Coins,
};
