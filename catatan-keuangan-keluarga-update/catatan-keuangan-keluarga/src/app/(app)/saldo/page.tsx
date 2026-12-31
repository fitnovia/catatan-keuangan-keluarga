"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/providers/store-provider";
import { balances, bankAccounts, cellKey, goldAccounts, sorted } from "@/lib/calc";
import { KIND_ICON, POCKET_SUGGESTIONS } from "@/lib/constants";
import { dec, gm, rp, today, uid } from "@/lib/format";
import type { AccKind } from "@/lib/types";
import { Button, Card, Chip, CommitMoneyInput, DeleteButton, Empty, MoneyInput, SectionTitle, cx, inputCls } from "@/components/ui";

export default function DompetPage() {
  const { S, me, set, del, toast } = useStore();
  const { a, p, cell } = useMemo(() => balances(S), [S]);
  const B = bankAccounts(S), G = goldAccounts(S), K = sorted(S.pk), all = sorted(S.acc);
  const price = +S.cfg.price || 0;
  const total = B.reduce((s, [k]) => s + a[k], 0);
  const gram = G.reduce((s, [k]) => s + a[k], 0);

  const [ed, setEd] = useState<string | null>(null); // kunci yang sedang diedit
  const [ev, setEv] = useState("");
  const [an, setAn] = useState(""), [ak, setAk] = useState<AccKind>("bank"), [pn, setPn] = useState("");
  const meta = () => ({ date: today(), by: me, ts: Date.now() });

  // Ketuk angka, ketik saldo yang benar; selisihnya dicatat otomatis.
  function commitCell(key: string, n: number) {
    setEd(null);
    const [pk, acc] = key.split("|");
    const d = n - (cell[key] || 0);
    if (!d) return;
    set(uid("t"), { ...meta(), t: d > 0 ? "in" : "out", amt: Math.abs(d), acc, pk, note: "Atur saldo" });
    toast("Saldo diperbarui 🌷");
  }
  function commitGold(id: string, g: number) {
    setEd(null);
    const d = g - a[id];
    if (!d) return;
    set(uid("t"), { ...meta(), t: d > 0 ? "gb" : "gs", amt: 0, g: Math.abs(d), acc: d > 0 ? "" : id, to: d > 0 ? id : "", note: "Atur emas" });
    toast("Emas diperbarui 🪙");
  }
  const tapCls = "rounded-2xl border-2 border-dashed border-line bg-bg px-3 py-1.5 font-display text-base font-semibold";

  return (
    <>
      <section className="rounded-3xl bg-panel p-5 text-center text-panel-fg shadow-soft">
        <p className="text-sm opacity-80">Total uang kita 🌸</p>
        <p className="mt-1 font-display text-[38px] font-semibold leading-none">{rp(total)}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {B.map(([k, x]) => {
            const Icon = KIND_ICON[x.kind];
            return (
              <span key={k} className="inline-flex items-center gap-1.5 rounded-full bg-white/50 px-3 py-1 text-[13px] font-semibold dark:bg-white/10">
                <Icon size={14} aria-hidden /> {x.name} {rp(a[k])}
              </span>
            );
          })}
        </div>
      </section>

      <SectionTitle guide="akun-kantong">Kantong &amp; isinya</SectionTitle>
      <p className="-mt-1 mb-3 text-[13px] text-muted">Ketuk angka untuk mengubah isinya. Selisihnya tercatat otomatis. Boleh pakai rumus: tulis = lalu hitungannya.</p>
      <div className="space-y-3">
        {K.map(([pk, x]) => (
          <Card key={pk}>
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 truncate font-display text-lg font-semibold">🎀 {x.name}</p>
              <p className={cx("font-display text-lg font-semibold", p[pk] < 0 && "text-neg")}>{rp(p[pk])}</p>
              <DeleteButton onConfirm={() => del(pk)} />
            </div>
            {B.map(([ac, y]) => {
              const key = cellKey(pk, ac), val = cell[key] || 0, Icon = KIND_ICON[y.kind];
              return (
                <div key={ac} className="mt-2 flex items-center gap-3 border-t-2 border-dotted border-line pt-2">
                  <Icon size={17} className="text-muted" aria-hidden />
                  <p className="min-w-0 flex-1 truncate">{y.name}</p>
                  {ed === key ? (
                    <MoneyInput autoFocus value={ev} onChange={setEv} onFormula={(n) => commitCell(key, n)}
                      onPlainBlur={() => commitCell(key, +ev || 0)} className="!mt-0 text-right" wrapperClassName="w-44" />
                  ) : (
                    <button onClick={() => { setEd(key); setEv(String(Math.max(0, val))); }} className={cx(tapCls, val < 0 && "text-neg")}>{rp(val)}</button>
                  )}
                </div>
              );
            })}
          </Card>
        ))}
        {!K.length && <Card><Empty>Belum ada kantong. Tambah di bawah ya 👇</Empty></Card>}
      </div>

      {G.length > 0 && (
        <>
          <SectionTitle>Emas 🪙</SectionTitle>
          <Card>
            <label htmlFor="price" className="block text-[13px] font-medium text-muted">Harga emas per gram (Rp)</label>
            <CommitMoneyInput id="price" value={price} placeholder="0" onCommit={(n) => set("cfg", { ...S.cfg, price: n })} />
            {G.map(([k, x]) => (
              <div key={k} className="mt-3 flex items-center gap-3 border-t-2 border-dotted border-line pt-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{x.name}</p>
                  {price > 0 && <p className="text-[13px] text-muted">≈ {rp(a[k] * price)} · total {gm(gram)} g</p>}
                </div>
                {ed === "g:" + k ? (
                  <input autoFocus inputMode="decimal" value={ev} onChange={(e) => setEv(e.target.value)}
                    onBlur={() => commitGold(k, dec(ev))} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                    className={cx(inputCls, "!mt-0 w-28 text-right")} />
                ) : (
                  <button onClick={() => { setEd("g:" + k); setEv(String(a[k]).replace(".", ",")); }} className={tapCls}>{gm(a[k])} g</button>
                )}
                <DeleteButton onConfirm={() => del(k)} />
              </div>
            ))}
          </Card>
        </>
      )}

      <SectionTitle>＋ Kantong baru</SectionTitle>
      <Card>
        <p className="text-[13px] text-muted">Kantong = untuk apa uangnya (Uang Umi, Uang Risiko, Tabungan…)</p>
        <div className="mt-2 flex flex-wrap gap-2">{POCKET_SUGGESTIONS.map((s) => <Chip key={s} onClick={() => setPn(s)}>{s}</Chip>)}</div>
        <input value={pn} onChange={(e) => setPn(e.target.value)} placeholder="Nama kantong" className={inputCls} />
        <Button size="sm" onClick={() => { if (!pn.trim()) return toast("Isi namanya dulu"); set(uid("p"), { name: pn.trim(), ts: Date.now() }); setPn(""); toast("Kantong ditambah 🎀"); }}>Tambah kantong</Button>
      </Card>

      <SectionTitle>＋ Akun baru</SectionTitle>
      <Card>
        <p className="text-[13px] text-muted">Akun = di mana uangnya (BCA, Cash, Emas…)</p>
        <input value={an} onChange={(e) => setAn(e.target.value)} placeholder="mis. BCA, Cash, Tabungan emas" className={inputCls} />
        <select value={ak} onChange={(e) => setAk(e.target.value as AccKind)} className={inputCls}>
          <option value="bank">Rekening bank</option><option value="cash">Cash</option><option value="emas">Emas</option>
        </select>
        <Button size="sm" onClick={() => { if (!an.trim()) return toast("Isi namanya dulu"); set(uid("a"), { name: an.trim(), kind: ak, ts: Date.now() }); setAn(""); toast("Akun ditambah 🏦"); }}>Tambah akun</Button>
        {all.map(([k, x]) => {
          const Icon = KIND_ICON[x.kind];
          return (
            <div key={k} className="mt-3 flex items-center gap-3 border-t-2 border-dotted border-line pt-3">
              <Icon size={17} className="text-muted" aria-hidden />
              <p className="min-w-0 flex-1 truncate">{x.name}</p>
              <p className="font-display font-semibold">{x.kind === "emas" ? `${gm(a[k])} g` : rp(a[k])}</p>
              <DeleteButton onConfirm={() => del(k)} />
            </div>
          );
        })}
      </Card>
    </>
  );
}
