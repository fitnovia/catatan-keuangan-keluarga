"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/providers/store-provider";
import { balances, bankAccounts, cellKey, frequentNotes, sorted, sortedTx } from "@/lib/calc";
import { rp, today, uid } from "@/lib/format";
import type { Tx } from "@/lib/types";
import { Button, Card, Chip, Empty, MoneyInput, Segmented, SectionTitle, inputCls, labelCls } from "@/components/ui";
import { TxRow } from "@/components/tx-row";

type Mode = "out" | "in" | "mv";
type List = [string, { name: string }][];

function Where({ P, B, pk, ac, onPk, onAc, l1, l2 }: {
  P: List; B: List; pk: string; ac: string; onPk: (k: string) => void; onAc: (k: string) => void; l1: string; l2: string;
}) {
  return (
    <>
      <label className={labelCls}>{l1}</label>
      <div className="mt-2 flex flex-wrap gap-2">
        {P.map(([k, x]) => <Chip key={k} on={k === pk} onClick={() => onPk(k)}>{x.name}</Chip>)}
      </div>
      <label className={labelCls}>{l2}</label>
      <div className="mt-2 flex flex-wrap gap-2">
        {B.map(([k, x]) => <Chip key={k} on={k === ac} onClick={() => onAc(k)}>{x.name}</Chip>)}
      </div>
    </>
  );
}

export default function CatatPage() {
  const { S, me, set, del, toast } = useStore();
  const [mode, setMode] = useState<Mode>("out");
  const [amt, setAmt] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today());
  const [pk0, setPk] = useState(""), [ac0, setAc] = useState("");
  const [pk2, setPk2] = useState(""), [ac2, setAc2] = useState("");

  const P = sorted(S.pk) as List, B = bankAccounts(S) as List;
  const pk = S.pk[pk0] ? pk0 : P[0]?.[0] ?? "";
  const ac = S.acc[ac0] ? ac0 : B[0]?.[0] ?? "";
  const dpk = S.pk[pk2] ? pk2 : pk, dac = S.acc[ac2] ? ac2 : ac; // tujuan ikut asal kalau tidak diubah
  const { cell } = useMemo(() => balances(S), [S]);
  const quick = mode === "mv" ? [] : frequentNotes(S, mode);

  function save() {
    const a = +amt;
    if (!a) return toast("Isi jumlahnya dulu ya 🌸");
    if (!pk || !ac) return toast("Pilih kantong dan akunnya dulu");
    const base = { date: date || today(), note: note.trim(), by: me, ts: Date.now() };
    let t: Tx;
    if (mode === "mv") {
      if (pk === dpk && ac === dac) return toast("Tujuannya sama dengan asalnya");
      t = { ...base, t: "mv2", amt: a, acc: ac, pk, to: dac, tp: dpk };
    } else t = { ...base, t: mode, amt: a, acc: ac, pk };
    set(uid("t"), t);
    setAmt(""); setNote(""); setPk2(""); setAc2("");
    toast("Tersimpan 💕");
  }

  function applyQuick(i: number) {
    const x = quick[i];
    if (!x) return;
    setNote(x.n);
    if (!amt) setAmt(String(x.last.amt));
    if (x.last.pk && S.pk[x.last.pk]) setPk(x.last.pk);
    if (x.last.acc && S.acc[x.last.acc]) setAc(x.last.acc);
  }

  const recent = sortedTx(S).slice(0, 6);
  return (
    <>
      <Segmented<Mode> value={mode} onChange={setMode} options={[["out", "Keluar 💸"], ["in", "Masuk 💰"], ["mv", "Pindah 🔁"]]} />

      {!P.length || !B.length ? (
        <Card className="text-center">
          <Empty>Buat dulu kantong dan akun di tab Dompet 🌷</Empty>
          <Link href="/saldo" className="text-sm font-semibold text-brand underline underline-offset-4">Buka Dompet</Link>
          <span className="mx-2 text-muted">·</span>
          <Link href="/panduan#mulai" className="text-sm font-semibold text-brand underline underline-offset-4">Baca panduan</Link>
        </Card>
      ) : (
        <Card>
          <MoneyInput id="amt" value={amt} onChange={setAmt} placeholder="0" className="py-4 text-center font-display text-4xl font-semibold" />
          <Where P={P} B={B} pk={pk} ac={ac} onPk={setPk} onAc={setAc}
            l1={mode === "in" ? "Masuk ke kantong mana?" : mode === "mv" ? "Dari kantong" : "Pakai uang kantong mana?"}
            l2={mode === "in" ? "Masuknya ke mana?" : mode === "mv" ? "Dari akun" : "Diambil dari mana?"} />
          {mode !== "in" && <p className="mt-3 text-[13px] text-muted">Isinya sekarang: {rp(cell[cellKey(pk, ac)] || 0)}</p>}

          {mode === "mv" && (
            <div className="mt-5 border-t-2 border-dotted border-line pt-1">
              <Where P={P} B={B} pk={dpk} ac={dac} onPk={setPk2} onAc={setAc2} l1="Ke kantong" l2="Ke akun" />
              <p className="mt-3 text-[13px] text-muted">Tarik tunai? Ganti akun tujuannya saja. Pindah kantong? Ganti kantong tujuannya saja.</p>
            </div>
          )}

          <label htmlFor="note" className={labelCls}>Catatan (boleh kosong)</label>
          <input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="mis. belanja, grab, jajan" autoComplete="off" className={inputCls} />
          {quick.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">{quick.map((x, i) => <Chip key={x.n} onClick={() => applyQuick(i)}>{x.n}</Chip>)}</div>
          )}
          <label htmlFor="date" className={labelCls}>Tanggal</label>
          <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
          <Button onClick={save}>Simpan 💗</Button>
        </Card>
      )}

      <SectionTitle>Terakhir dicatat</SectionTitle>
      <Card>
        {recent.length ? recent.map(([k, t]) => <TxRow key={k} id={k} t={t} S={S} onDelete={del} />) : <Empty>Belum ada catatan.</Empty>}
      </Card>
    </>
  );
}
