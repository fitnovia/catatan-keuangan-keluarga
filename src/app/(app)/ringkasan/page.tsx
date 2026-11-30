"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import { monthSummary, sortedTx } from "@/lib/calc";
import { CATS } from "@/lib/constants";
import { downloadCsv } from "@/lib/csv";
import { fmt, rp, today } from "@/lib/format";
import { TxRow } from "@/components/tx-row";
import { Button, Card, CommitMoneyInput, Empty, ProgressBar, SectionTitle, inputCls, cx } from "@/components/ui";

export default function RingkasanPage() {
  const { S, set, del } = useStore();
  const [month, setMonth] = useState(today().slice(0, 7));
  const { income, expense, byCat } = useMemo(() => monthSummary(S, month), [S, month]);
  const net = income - expense;
  const txs = sortedTx(S).filter(([, t]) => t.date.slice(0, 7) === month);

  return (
    <>
      <Card>
        <label htmlFor="mon" className="sr-only">Bulan</label>
        <input id="mon" type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={cx(inputCls, "!mt-0")} />
        <div className="mt-4 grid grid-cols-3 divide-x divide-line">
          <Stat label="Masuk" value={rp(income)} tone="text-pos" />
          <Stat label="Keluar" value={rp(expense)} tone="text-neg" />
          <Stat label="Selisih" value={rp(net)} tone={net < 0 ? "text-neg" : "text-ink"} />
        </div>
      </Card>

      <SectionTitle>Per kategori</SectionTitle>
      <Card>
        <p className="mb-1 text-[13px] text-muted">Isi kolom batas untuk anggaran bulanan.</p>
        {CATS.map(({ name, icon: Icon }) => {
          const spent = byCat[name] || 0;
          const bud = +S.cfg.bud[name] || 0;
          return (
            <div key={name} className="border-t border-line py-3 first:border-t-0">
              <div className="flex items-center gap-3">
                <Icon size={18} className="text-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{name}</p>
                  <p className={cx("text-[13px]", bud && spent > bud ? "text-neg" : "text-muted")}>
                    {rp(spent)}{bud ? ` dari ${fmt(bud)}` : ""}
                  </p>
                </div>
                <CommitMoneyInput
                  value={bud} placeholder="Batas" aria-label={`Batas ${name}`}
                  onCommit={(n) => set("cfg", { ...S.cfg, bud: { ...S.cfg.bud, [name]: n } })}
                  className="!mt-0 text-right" wrapperClassName="w-[160px] shrink-0"
                />
              </div>
              {bud > 0 && <ProgressBar ratio={spent / bud} over={spent > bud} />}
            </div>
          );
        })}
      </Card>

      <SectionTitle>Transaksi bulan ini</SectionTitle>
      <Card>
        {txs.length ? txs.map(([k, t]) => <TxRow key={k} id={k} t={t} S={S} onDelete={del} />) : <Empty>Kosong.</Empty>}
      </Card>

      <Button variant="outline" onClick={() => downloadCsv(S)} className="flex items-center justify-center gap-2">
        <Download size={18} aria-hidden /> Unduh CSV
      </Button>
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="px-3 first:pl-0 last:pr-0">
      <p className="text-[13px] text-muted">{label}</p>
      <p className={cx("font-display text-lg font-semibold leading-tight", tone)}>{value}</p>
    </div>
  );
}
