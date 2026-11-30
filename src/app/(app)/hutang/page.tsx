"use client";

import { useState } from "react";
import { useStore } from "@/providers/store-provider";
import { bankAccounts, sorted } from "@/lib/calc";
import { digits, rp, today, uid } from "@/lib/format";
import type { Debt } from "@/lib/types";
import {
  Button, Card, DeleteButton, Empty, MoneyInput, ProgressBar, SectionTitle, Select, inputCls, cx,
} from "@/components/ui";

function DebtCard({ id, d }: { id: string; d: Debt }) {
  const { S, me, set, del, toast } = useStore();
  const [amt, setAmt] = useState("");
  const [from, setFrom] = useState("");
  const [pk, setPk] = useState("");

  const banks = bankAccounts(S).map(([i, x]) => ({ id: i, name: x.name }));
  const pockets = sorted(S.pk).map(([i, x]) => ({ id: i, name: x.name }));
  const pkv = pockets.some((o) => o.id === pk) ? pk : pockets[0]?.id ?? "";

  function pay() {
    const n = digits(amt);
    if (!n) return toast("Isi jumlah bayar");
    set(id, { ...d, paid: d.paid + n });
    if (from) {
      set(uid("t"), {
        t: "out", amt: n, acc: from, pk: pkv, cat: "Tagihan & cicilan",
        note: "Bayar " + d.name, date: today(), by: me, ts: Date.now(),
      });
    }
    setAmt("");
    toast("Pembayaran dicatat");
  }

  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{d.name}</p>
          <p className="text-[13px] text-muted">Sisa {rp(d.total - d.paid)} dari {rp(d.total)}</p>
        </div>
        <DeleteButton onConfirm={() => del(id)} />
      </div>
      <ProgressBar ratio={d.total ? d.paid / d.total : 0} />
      <MoneyInput value={amt} onChange={setAmt} placeholder="Jumlah bayar" />
      <div className="grid grid-cols-2 gap-2">
        <Select value={from} onChange={setFrom} options={banks} none="Akun: tidak dicatat" />
        <Select value={pkv} onChange={setPk} options={pockets} />
      </div>
      <Button size="sm" onClick={pay}>Bayar</Button>
    </Card>
  );
}

export default function HutangPage() {
  const { S, set, toast } = useStore();
  const debts = sorted(S.debt);

  const [name, setName] = useState("");
  const [total, setTotal] = useState("");
  const [paid, setPaid] = useState("");

  function add() {
    if (!name.trim() || !+total) return toast("Isi nama dan total");
    set(uid("d"), { name: name.trim(), total: +total, paid: +paid || 0, ts: Date.now() });
    setName(""); setTotal(""); setPaid("");
  }

  return (
    <>
      {debts.length ? (
        <div className="space-y-3">
          {debts.map(([k, d]) => <DebtCard key={k} id={k} d={d} />)}
        </div>
      ) : (
        <Card><Empty>Belum ada hutang tercatat.</Empty></Card>
      )}

      <SectionTitle>Tambah hutang</SectionTitle>
      <Card>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama, mis. Koperasi" className={cx(inputCls, "!mt-0")} />
        <MoneyInput value={total} onChange={setTotal} placeholder="Total" />
        <MoneyInput value={paid} onChange={setPaid} placeholder="Sudah terbayar" />
        <Button onClick={add}>Tambah</Button>
      </Card>
    </>
  );
}
