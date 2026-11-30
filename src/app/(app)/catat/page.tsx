"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/providers/store-provider";
import { bankAccounts, frequentNotes, goldAccounts, sorted, sortedTx } from "@/lib/calc";
import { CATS } from "@/lib/constants";
import { dec, today, uid } from "@/lib/format";
import type { Tx } from "@/lib/types";
import {
  Button, Card, Chip, Empty, MoneyInput, Segmented, SectionTitle, Select, inputCls, labelCls,
} from "@/components/ui";
import { TxRow } from "@/components/tx-row";

type Mode = "out" | "in" | "mv" | "au";
type Opt = { id: string; name: string };
const toOpts = (l: [string, { name: string }][]): Opt[] => l.map(([id, x]) => ({ id, name: x.name }));

const LABELS: Record<string, [string, string]> = {
  out: ["Dari akun", "Untuk kantong"],
  in: ["Masuk ke akun", "Ke kantong"],
  mva: ["Dari akun", "Ke akun"],
  mvk: ["Dari kantong", "Ke kantong"],
  aub: ["Dibayar dari akun (boleh kosong)", "Disimpan di akun emas"],
  aus: ["Emas dari akun", "Hasil masuk ke akun"],
};

export default function CatatPage() {
  const { S, me, set, del, toast } = useStore();

  const [mode, setMode] = useState<Mode>("out");
  const [subM, setSubM] = useState<"a" | "k">("a");
  const [subE, setSubE] = useState<"b" | "s">("b");
  const [cat, setCat] = useState(CATS[0].name);
  const [f, setF] = useState("");
  const [t2, setT2] = useState("");
  const [pk, setPk] = useState("");
  const [amt, setAmt] = useState("");
  const [g, setG] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today());

  const mk = mode === "mv" ? "mv" + subM : mode === "au" ? "au" + subE : mode;
  const B = useMemo(() => toOpts(bankAccounts(S)), [S]);
  const G = useMemo(() => toOpts(goldAccounts(S)), [S]);
  const P = useMemo(() => toOpts(sorted(S.pk)), [S]);
  const lists: Record<string, [Opt[], Opt[]]> = {
    out: [B, P], in: [B, P], mva: [B, B], mvk: [P, P], aub: [B, G], aus: [G, B],
  };
  const [L1, L2] = lists[mk];
  const sameList = mk === "mva" || mk === "mvk";
  const gold = mode === "au";
  const quick = mode === "out" || mode === "in" ? frequentNotes(S, mode) : [];

  // Nilai efektif: pilihan tersimpan jika masih valid, kalau tidak pakai default.
  const fv = (f === "" && mk === "aub") || L1.some((o) => o.id === f) ? f : L1[0]?.id ?? "";
  const tv =
    L2.some((o) => o.id === t2) && !(sameList && t2 === fv)
      ? t2
      : (L2.find((o) => !sameList || o.id !== fv) ?? L2[0])?.id ?? "";
  const pv = P.some((o) => o.id === pk) ? pk : P[0]?.id ?? "";

  function save() {
    const a = +amt;
    const gr = dec(g);
    const base = { date: date || today(), note: note.trim(), by: me, ts: Date.now() };
    let t: Tx;

    if (mk === "out" || mk === "in") {
      if (!a) return toast("Isi jumlahnya dulu");
      t = { ...base, t: mk, amt: a, acc: fv, pk: pv, cat: mk === "out" ? cat : "Pemasukan" };
    } else if (mk === "mva" || mk === "mvk") {
      if (!a) return toast("Isi jumlahnya dulu");
      if (fv === tv) return toast("Pilih tujuan yang berbeda");
      t = mk === "mva"
        ? { ...base, t: "tf", amt: a, acc: fv, to: tv }
        : { ...base, t: "mv", amt: a, pk: fv, to: tv };
    } else {
      if (!gr) return toast("Isi berat emas (gram)");
      t = { ...base, t: mk === "aub" ? "gb" : "gs", amt: a, g: gr, acc: fv, to: tv };
    }

    set(uid("t"), t);
    setAmt(""); setG(""); setNote("");
    toast("Tersimpan");
  }

  function applyQuick(i: number) {
    const x = quick[i];
    if (!x) return;
    setNote(x.n);
    if (mode === "out" && x.last.cat) setCat(x.last.cat);
    if (!amt) setAmt(String(x.last.amt));
    if (x.last.acc && S.acc[x.last.acc]) setF(x.last.acc);
    if (x.last.pk && S.pk[x.last.pk]) setPk(x.last.pk);
  }

  function noteBlur() {
    if (mode !== "out") return;
    const m = quick.find((x) => x.n.toLowerCase() === note.trim().toLowerCase());
    if (m?.last.cat) setCat(m.last.cat);
  }

  const missingBase = !B.length || !P.length;
  const missingGold = !missingBase && (!L1.length || !L2.length);
  const recent = sortedTx(S).slice(0, 6);

  return (
    <>
      <Segmented<Mode>
        value={mode} onChange={setMode}
        options={[["out", "Keluar"], ["in", "Masuk"], ["mv", "Pindah"], ["au", "Emas"]]}
      />

      {mode === "mv" && (
        <div className="-mt-1 mb-4 flex flex-wrap gap-2">
          <Chip on={subM === "a"} onClick={() => setSubM("a")}>Antar akun</Chip>
          <Chip on={subM === "k"} onClick={() => setSubM("k")}>Antar kantong</Chip>
        </div>
      )}
      {mode === "au" && (
        <div className="-mt-1 mb-4 flex flex-wrap gap-2">
          <Chip on={subE === "b"} onClick={() => setSubE("b")}>Beli emas</Chip>
          <Chip on={subE === "s"} onClick={() => setSubE("s")}>Jual emas</Chip>
        </div>
      )}

      {missingBase ? (
        <Card className="text-center">
          <Empty>Buat dulu akun dan kantong di tab Saldo.</Empty>
          <Link href="/saldo" className="text-sm font-semibold text-brand underline underline-offset-4">Buka Saldo</Link>
          <span className="mx-2 text-muted">·</span>
          <Link href="/panduan#mulai" className="text-sm font-semibold text-brand underline underline-offset-4">Baca panduan</Link>
        </Card>
      ) : missingGold ? (
        <Card><Empty>Tambahkan akun jenis Emas di tab Saldo dulu.</Empty></Card>
      ) : (
        <Card>
          {gold && (
            <>
              <label htmlFor="g" className="block text-[13px] font-medium text-muted">Berat emas (gram)</label>
              <input id="g" inputMode="decimal" placeholder="0,0" value={g} onChange={(e) => setG(e.target.value)} className={inputCls} />
              <label className={labelCls}>{subE === "b" ? "Harga beli total (Rp)" : "Hasil jual total (Rp)"}</label>
            </>
          )}
          <MoneyInput
            id="amt" value={amt} onChange={setAmt} placeholder="0"
            className={gold ? "" : "py-4 text-center font-display text-4xl font-bold"}
          />

          {mode === "out" && (
            <>
              <label className={labelCls}>Kategori</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {CATS.map(({ name, icon: Icon }) => (
                  <Chip key={name} on={name === cat} onClick={() => setCat(name)}>
                    <Icon size={15} aria-hidden /> {name}
                  </Chip>
                ))}
              </div>
            </>
          )}

          <label className={labelCls}>{LABELS[mk][0]}</label>
          <Select value={fv} onChange={setF} options={L1} none={mk === "aub" ? "Tidak dipotong dari akun" : undefined} />

          <label className={labelCls}>{LABELS[mk][1]}</label>
          {mode === "out" || mode === "in"
            ? <Select value={pv} onChange={setPk} options={P} />
            : <Select value={tv} onChange={setT2} options={L2} />}

          <label htmlFor="note" className={labelCls}>Catatan (boleh kosong)</label>
          <input
            id="note" value={note} onChange={(e) => setNote(e.target.value)} onBlur={noteBlur}
            placeholder="mis. grab, jajan, kuota" autoComplete="off" className={inputCls}
          />
          {quick.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {quick.map((x, i) => <Chip key={x.n} onClick={() => applyQuick(i)}>{x.n}</Chip>)}
            </div>
          )}

          <label htmlFor="date" className={labelCls}>Tanggal</label>
          <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />

          <Button onClick={save}>Simpan</Button>
        </Card>
      )}

      <SectionTitle>Terakhir dicatat</SectionTitle>
      <Card>
        {recent.length
          ? recent.map(([k, t]) => <TxRow key={k} id={k} t={t} S={S} onDelete={del} />)
          : <Empty>Belum ada catatan.</Empty>}
      </Card>
    </>
  );
}
