"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Coins } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import { balances, bankAccounts, goldAccounts, sorted } from "@/lib/calc";
import { KIND_ICON, POCKET_SUGGESTIONS } from "@/lib/constants";
import { dec, digits, gm, rp, today, uid } from "@/lib/format";
import type { AccKind } from "@/lib/types";
import {
  Button, Card, Chip, CommitMoneyInput, DeleteButton, Empty, MoneyInput, SectionTitle,
  Select, cx, inputCls, labelCls,
} from "@/components/ui";

export default function SaldoPage() {
  const { S, me, set, del, toast } = useStore();
  const { a, p } = useMemo(() => balances(S), [S]);
  const B = bankAccounts(S);
  const G = goldAccounts(S);
  const pockets = sorted(S.pk);
  const all = sorted(S.acc).map(([id, x]) => ({ id, name: x.name }));
  const price = +S.cfg.price || 0;

  const cash = B.reduce((s, [k]) => s + a[k], 0);
  const gram = G.reduce((s, [k]) => s + a[k], 0);

  const [setup, setSetup] = useState(() => !Object.keys(S.acc).length || !Object.keys(S.pk).length);
  const [ck, setCk] = useState<Record<string, string>>({});
  const [armed, setArmed] = useState("");
  const [an, setAn] = useState("");
  const [ak, setAk] = useState<AccKind>("bank");
  const [pn, setPn] = useState("");
  const [sa, setSa] = useState("");
  const [sp, setSp] = useState("");
  const [svm, setSvm] = useState("");
  const [svg, setSvg] = useState("");

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(""), 5000);
    return () => clearTimeout(t);
  }, [armed]);

  const base = () => ({ date: today(), note: "", by: me, ts: Date.now() });

  function checkBalance(k: string) {
    const real = digits(ck[k] || "");
    if (!ck[k]) return toast("Ketik saldo aslinya dulu");
    const d = real - a[k];
    if (!d) { setArmed(""); return toast("Pas, tidak ada selisih"); }
    if (armed === k) {
      set(uid("t"), { ...base(), t: d > 0 ? "in" : "out", amt: Math.abs(d), acc: k, pk: "", cat: "Koreksi", note: "Koreksi saldo" });
      setArmed(""); setCk((c) => ({ ...c, [k]: "" }));
      toast("Saldo dikoreksi");
    } else {
      setArmed(k);
      toast(`Selisih ${rp(d)}. Tekan Cek saldo lagi untuk mengoreksi`);
    }
  }

  function addAccount() {
    if (!an.trim()) return toast("Isi nama akun");
    set(uid("a"), { name: an.trim(), kind: ak, ts: Date.now() });
    setAn(""); toast("Akun ditambah");
  }
  function addPocket() {
    if (!pn.trim()) return toast("Isi nama kantong");
    set(uid("p"), { name: pn.trim(), ts: Date.now() });
    setPn(""); toast("Kantong ditambah");
  }
  function addInitial() {
    const accId = sa || all[0]?.id;
    const acc = S.acc[accId];
    if (!acc) return toast("Pilih akun dulu");
    if (acc.kind === "emas") {
      const g = dec(svg);
      if (!g) return toast("Isi gramnya");
      set(uid("t"), { t: "gb", amt: 0, g, acc: "", to: accId, note: "Saldo awal", cat: "Saldo awal", date: today(), by: me, ts: Date.now() });
      setSvg("");
    } else {
      const pkId = sp || pockets[0]?.[0];
      const m = +svm;
      if (!m || !pkId) return toast("Isi kantong dan jumlahnya");
      set(uid("t"), { t: "in", amt: m, acc: accId, pk: pkId, note: "Saldo awal", cat: "Saldo awal", date: today(), by: me, ts: Date.now() });
      setSvm("");
    }
    toast("Saldo awal tersimpan");
  }

  return (
    <>
      {/* Ringkasan total: satu-satunya panel gelap di halaman */}
      <section className="rounded-lg bg-panel p-5 text-panel-fg">
        <p className="text-sm opacity-70">Total di rekening &amp; cash</p>
        <p className="mt-1 font-display text-[40px] font-bold leading-none tracking-tight">{rp(cash)}</p>
        <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-white/10">
          <div className="bg-panel p-3">
            <p className="text-xs opacity-70">Emas</p>
            <p className="font-display text-lg font-semibold">{gm(gram)} g</p>
          </div>
          <div className="bg-panel p-3">
            <p className="text-xs opacity-70">Nilai emas sekarang</p>
            <p className="font-display text-lg font-semibold">{price ? rp(gram * price) : "Isi harga/gram"}</p>
          </div>
        </div>
      </section>

      <SectionTitle guide="akun-kantong">Akun (di mana uangnya)</SectionTitle>
      <Card>
        {B.length ? B.map(([k, x], i) => {
          const Icon = KIND_ICON[x.kind];
          return (
            <div key={k} className={cx("py-3 first:pt-0 last:pb-0", i > 0 && "border-t border-line")}>
              <div className="flex items-center gap-3">
                <Icon size={18} className="text-muted" aria-hidden />
                <p className="min-w-0 flex-1 truncate font-medium">{x.name}</p>
                <p className={cx("font-display text-base font-semibold", a[k] < 0 && "text-neg")}>{rp(a[k])}</p>
                <DeleteButton onConfirm={() => del(k)} />
              </div>
              <div className="mt-2 flex items-start gap-2">
                <MoneyInput
                  value={ck[k] || ""} onChange={(v) => setCk((c) => ({ ...c, [k]: v }))}
                  placeholder="Saldo asli saat ini" className="!mt-0" wrapperClassName="flex-1"
                />
                <Button variant="outline" size="sm" className="!mt-0 whitespace-nowrap" onClick={() => checkBalance(k)}>
                  {armed === k ? "Koreksi" : "Cek saldo"}
                </Button>
              </div>
            </div>
          );
        }) : <Empty>Belum ada akun.</Empty>}
      </Card>

      <SectionTitle>Emas</SectionTitle>
      <Card>
        <label htmlFor="price" className="block text-[13px] font-medium text-muted">Harga emas per gram (Rp), update kapan saja</label>
        <CommitMoneyInput id="price" value={price} placeholder="0" onCommit={(n) => set("cfg", { ...S.cfg, price: n })} />
        {G.map(([k, x]) => (
          <div key={k} className="mt-3 flex items-center gap-3 border-t border-line pt-3">
            <Coins size={18} className="text-muted" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{x.name}</p>
              {price > 0 && <p className="text-[13px] text-muted">≈ {rp(a[k] * price)}</p>}
            </div>
            <p className="font-display text-base font-semibold">{gm(a[k])} g</p>
            <DeleteButton onConfirm={() => del(k)} />
          </div>
        ))}
      </Card>

      <SectionTitle guide="akun-kantong">Kantong (untuk apa uangnya)</SectionTitle>
      <Card>
        {pockets.length ? pockets.map(([k, x]) => (
          <div key={k} className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0">
            <p className="min-w-0 flex-1 truncate font-medium">{x.name}</p>
            <p className={cx("font-display text-base font-semibold", p[k] < 0 && "text-neg")}>{rp(p[k])}</p>
            <DeleteButton onConfirm={() => del(k)} />
          </div>
        )) : <Empty>Belum ada kantong.</Empty>}
      </Card>

      <button
        onClick={() => setSetup((v) => !v)} aria-expanded={setup}
        className="mt-4 flex w-full items-center justify-between rounded-lg border border-line bg-surface px-4 py-3 text-[15px] font-semibold hover:bg-bg"
      >
        Atur akun, kantong &amp; saldo awal
        <ChevronDown size={18} className={cx("transition", setup && "rotate-180")} aria-hidden />
      </button>

      {setup && (
        <Card className="mt-3">
          <h3 className="font-display text-base font-semibold">Tambah akun</h3>
          <input value={an} onChange={(e) => setAn(e.target.value)} placeholder="mis. BCA, Cash, Tabungan emas" className={inputCls} />
          <select value={ak} onChange={(e) => setAk(e.target.value as AccKind)} className={inputCls}>
            <option value="bank">Rekening bank</option>
            <option value="cash">Cash</option>
            <option value="emas">Emas</option>
          </select>
          <Button size="sm" onClick={addAccount}>Tambah akun</Button>

          <h3 className="mt-7 font-display text-base font-semibold">Tambah kantong</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {POCKET_SUGGESTIONS.map((s) => <Chip key={s} onClick={() => setPn(s)}>{s}</Chip>)}
          </div>
          <input value={pn} onChange={(e) => setPn(e.target.value)} placeholder="Nama kantong" className={inputCls} />
          <Button size="sm" onClick={addPocket}>Tambah kantong</Button>

          <h3 className="mt-7 font-display text-base font-semibold">Saldo awal</h3>
          <p className="mt-1 text-[13px] text-muted">
            Contoh: Uang makan di BCA 500.000, lalu di Cash 200.000 (dua kali isi). Untuk akun emas isi gram.
          </p>
          <Select value={sa || all[0]?.id || ""} onChange={setSa} options={all} />
          <Select value={sp || pockets[0]?.[0] || ""} onChange={setSp} options={pockets.map(([id, x]) => ({ id, name: x.name }))} />
          {S.acc[sa || all[0]?.id || ""]?.kind === "emas"
            ? <input value={svg} onChange={(e) => setSvg(e.target.value)} inputMode="decimal" placeholder="Jumlah gram" className={inputCls} />
            : <MoneyInput value={svm} onChange={setSvm} placeholder="Jumlah (Rp), boleh rumus: =1000000-300000" />}
          <Button size="sm" onClick={addInitial}>Simpan saldo awal</Button>
        </Card>
      )}
    </>
  );
}
