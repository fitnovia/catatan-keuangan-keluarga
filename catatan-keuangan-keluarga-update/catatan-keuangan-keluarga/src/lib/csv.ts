import { nameOf, sortedTx } from "./calc";
import { cap } from "./format";
import type { State } from "./types";

export function downloadCsv(S: State) {
  const q = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const rows = [
    ["tanggal", "tipe", "rupiah", "gram", "akun", "tujuan/akun2", "kantong", "kategori", "catatan", "oleh"]
      .map(q).join(","),
  ];
  for (const [, t] of sortedTx(S)) {
    rows.push(
      [
        t.date, t.t, t.amt, t.g, nameOf(S.acc, t.acc),
        S.acc[t.to ?? ""]?.name ?? S.pk[t.to ?? ""]?.name ?? "",
        S.pk[t.pk ?? ""]?.name ?? "", t.cat, t.note, cap(t.by),
      ].map(q).join(",")
    );
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
  a.download = "catatan-keuangan.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
