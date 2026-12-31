"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import { sortedTx } from "@/lib/calc";
import { downloadCsv } from "@/lib/csv";
import { today } from "@/lib/format";
import { TxRow } from "@/components/tx-row";
import { Button, Card, Empty, inputCls, cx } from "@/components/ui";

export default function RiwayatPage() {
  const { S, del } = useStore();
  const [month, setMonth] = useState(today().slice(0, 7));
  const txs = sortedTx(S).filter(([, t]) => t.date.slice(0, 7) === month);
  return (
    <>
      <Card>
        <label htmlFor="mon" className="sr-only">Bulan</label>
        <input id="mon" type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={cx(inputCls, "!mt-0")} />
      </Card>
      <div className="mt-3" />
      <Card>
        {txs.length ? txs.map(([k, t]) => <TxRow key={k} id={k} t={t} S={S} onDelete={del} />) : <Empty>Belum ada catatan di bulan ini 🌸</Empty>}
      </Card>
      <Button variant="outline" onClick={() => downloadCsv(S)} className="flex items-center justify-center gap-2">
        <Download size={18} aria-hidden /> Unduh CSV
      </Button>
    </>
  );
}
