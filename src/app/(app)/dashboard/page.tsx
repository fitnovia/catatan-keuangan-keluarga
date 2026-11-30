"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CircleAlert, CircleCheck, Coins, Info, TriangleAlert } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import {
  balances, bankAccounts, budgetRows, dailyExpense, goldAccounts, lastMonths, monthSummary, sorted,
} from "@/lib/calc";
import { CATS, KIND_ICON } from "@/lib/constants";
import { fmt, gm, rp, today } from "@/lib/format";
import { Card, ProgressBar, SectionTitle, cx } from "@/components/ui";

const monthShort = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(y, m - 1, 1));
};

type Alert = { level: "high" | "mid"; text: string };

export default function DashboardPage() {
  const { S } = useStore();
  const now = today();
  const month = now.slice(0, 7);
  const day = +now.slice(8, 10);
  const [yy, mm] = month.split("-").map(Number);
  const days = new Date(yy, mm, 0).getDate();

  const { a, p } = useMemo(() => balances(S), [S]);
  const cur = useMemo(() => monthSummary(S, month), [S, month]);
  const daily = useMemo(() => dailyExpense(S, month), [S, month]);
  const trend = useMemo(() => lastMonths(6, month).map((m) => ({ m, ...monthSummary(S, m) })), [S, month]);
  const budgets = useMemo(() => budgetRows(S, cur.byCat, day, days), [S, cur, day, days]);

  const B = bankAccounts(S);
  const G = goldAccounts(S);
  const pockets = sorted(S.pk);
  const price = +S.cfg.price || 0;
  const cash = B.reduce((s, [k]) => s + a[k], 0);
  const gram = G.reduce((s, [k]) => s + a[k], 0);
  const net = cur.income - cur.expense;
  const perDay = day > 0 ? cur.expense / day : 0;
  const projected = perDay * days;

  // ---- peringatan ----
  const alerts: Alert[] = [];
  for (const b of budgets) {
    if (b.level === "over")
      alerts.push({ level: "high", text: `${b.name} melewati batas ${rp(b.spent - b.limit)} (${rp(b.spent)} dari ${fmt(b.limit)})` });
    else if (b.level === "near")
      alerts.push({ level: "mid", text: `${b.name} sudah ${Math.round(b.ratio * 100)}% dari batas, sisa ${rp(b.limit - b.spent)}` });
    else if (b.paceOver)
      alerts.push({ level: "mid", text: `${b.name}: dengan laju sekarang diperkirakan ${rp(b.projected)}, di atas batas ${fmt(b.limit)}` });
  }
  pockets.forEach(([k, x]) => { if (p[k] < 0) alerts.push({ level: "high", text: `Kantong ${x.name} minus ${rp(-p[k])}` }); });
  B.forEach(([k, x]) => { if (a[k] < 0) alerts.push({ level: "high", text: `Akun ${x.name} minus ${rp(-a[k])}` }); });
  alerts.sort((x, y) => (x.level === y.level ? 0 : x.level === "high" ? -1 : 1));

  // ---- kategori ----
  const byName = new Map(budgets.map((b) => [b.name, b]));
  const catRows = CATS.map((c) => ({ ...c, spent: cur.byCat[c.name] || 0, limit: +S.cfg.bud[c.name] || 0 }))
    .filter((r) => r.spent > 0 || r.limit > 0)
    .sort((x, y) => y.spent - x.spent);

  // ---- posisi uang ----
  const posCash = Math.max(1, B.reduce((s, [k]) => s + Math.max(0, a[k]), 0));
  const posPk = Math.max(1, pockets.reduce((s, [k]) => s + Math.max(0, p[k]), 0));

  // ---- hutang ----
  const debts = sorted(S.debt);
  const debtTotal = debts.reduce((s, [, d]) => s + d.total, 0);
  const debtPaid = debts.reduce((s, [, d]) => s + d.paid, 0);

  const empty = !B.length || !pockets.length;
  const peak = Math.max(...daily);
  const peakDay = daily.indexOf(peak) + 1;

  return (
    <>
      {empty && (
        <Card className="mb-4 flex items-start gap-3">
          <Info size={20} className="mt-0.5 shrink-0 text-brand" aria-hidden />
          <p className="text-[15px]">
            Belum ada akun dan kantong. Baca <Link href="/panduan#mulai" className="font-semibold text-brand underline underline-offset-4">panduan</Link> sebentar,
            lalu atur di <Link href="/saldo" className="font-semibold text-brand underline underline-offset-4">Saldo</Link>.
          </p>
        </Card>
      )}

      {/* Peringatan */}
      {alerts.length > 0 ? (
        <div className="mb-4 space-y-2" role="region" aria-label="Peringatan">
          {alerts.map((al, i) => (
            <div key={i} className={cx("flex items-start gap-3 rounded-lg border px-3.5 py-3 text-[15px]",
              al.level === "high" ? "border-neg/40 bg-neg/10" : "border-warn/40 bg-warn/10")}>
              <TriangleAlert size={18} className={cx("mt-0.5 shrink-0", al.level === "high" ? "text-neg" : "text-warn")} aria-hidden />
              <p>{al.text}</p>
            </div>
          ))}
        </div>
      ) : budgets.length > 0 ? (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-3 text-[15px]">
          <CircleCheck size={18} className="shrink-0 text-pos" aria-hidden />
          <p>Semua kategori masih di bawah 80% dari batas.</p>
        </div>
      ) : (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-3 text-[15px]">
          <Info size={18} className="shrink-0 text-muted" aria-hidden />
          <p>
            Peringatan batas belum aktif. Isi batas per kategori di{" "}
            <Link href="/ringkasan" className="font-semibold text-brand underline underline-offset-4">Ringkasan</Link>.
          </p>
        </div>
      )}

      {/* Panel utama */}
      <section className="rounded-lg bg-panel p-5 text-panel-fg">
        <p className="text-sm opacity-70">Total uang di rekening &amp; cash</p>
        <p className="mt-1 font-display text-[40px] font-bold leading-none tracking-tight">{rp(cash)}</p>
        <div className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-md bg-white/10">
          <Mini label="Masuk bulan ini" value={rp(cur.income)} />
          <Mini label="Keluar bulan ini" value={rp(cur.expense)} />
          <Mini label="Selisih" value={rp(net)} />
        </div>
        {cur.expense > 0 && (
          <p className="mt-4 text-sm opacity-80">
            Hari ke-{day} dari {days}. Rata-rata keluar {rp(perDay)} per hari, perkiraan akhir bulan {rp(projected)}.
          </p>
        )}
      </section>

      {/* Kategori vs batas */}
      <SectionTitle>Pengeluaran per kategori</SectionTitle>
      <Card>
        {catRows.length ? catRows.map(({ name, icon: Icon, spent, limit }) => {
          const b = byName.get(name);
          const tone = !b ? "brand" : b.level === "over" ? "neg" : b.level === "near" ? "warn" : "pos";
          const ratio = limit ? spent / limit : cur.expense ? spent / cur.expense : 0;
          return (
            <div key={name} className="border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <Icon size={18} className="shrink-0 text-muted" aria-hidden />
                <p className="min-w-0 flex-1 truncate font-medium">{name}</p>
                <p className={cx("font-display text-base font-semibold",
                  b?.level === "over" && "text-neg", b?.level === "near" && "text-warn")}>
                  {rp(spent)}
                </p>
              </div>
              <ProgressBar ratio={ratio} tone={tone} />
              <p className="mt-1 text-[13px] text-muted">
                {limit
                  ? spent > limit ? `Lewat ${rp(spent - limit)} dari batas ${fmt(limit)}` : `Sisa ${rp(limit - spent)} dari batas ${fmt(limit)}`
                  : `${Math.round(ratio * 100)}% dari total pengeluaran · belum ada batas`}
              </p>
            </div>
          );
        }) : <p className="py-4 text-center text-sm text-muted">Belum ada pengeluaran bulan ini.</p>}
      </Card>

      {/* Grafik harian */}
      <SectionTitle>Pengeluaran per hari</SectionTitle>
      <Card>
        <div className="flex items-baseline justify-between text-[13px] text-muted">
          <span>Tertinggi {peak ? `tanggal ${peakDay}: ${rp(peak)}` : "-"}</span>
          <span>Rp {fmt(peak)}</span>
        </div>
        <div className="mt-2 flex h-32 items-end gap-[3px]" role="img" aria-label="Grafik pengeluaran harian bulan ini">
          {daily.map((v, i) => (
            <div
              key={i} title={`Tanggal ${i + 1}: ${rp(v)}`}
              className={cx("flex-1 rounded-t-sm", !v ? "bg-line" : i + 1 === day ? "bg-brand" : "bg-brand/45")}
              style={{ height: v ? `${Math.max(4, (v / peak) * 100)}%` : "2px" }}
            />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-muted">
          <span>1</span><span>{Math.ceil(days / 2)}</span><span>{days}</span>
        </div>
      </Card>

      {/* Tren 6 bulan */}
      <SectionTitle>6 bulan terakhir</SectionTitle>
      <Card>
        <TrendChart data={trend} />
      </Card>

      {/* Posisi uang */}
      <SectionTitle guide="akun-kantong">Posisi uang</SectionTitle>
      <Card>
        <p className="mb-2 text-[13px] font-medium text-muted">Di akun mana</p>
        {B.map(([k, x]) => {
          const Icon = KIND_ICON[x.kind];
          return (
            <div key={k} className="py-2">
              <div className="flex items-center gap-3">
                <Icon size={16} className="text-muted" aria-hidden />
                <p className="min-w-0 flex-1 truncate">{x.name}</p>
                <p className={cx("font-display font-semibold", a[k] < 0 && "text-neg")}>{rp(a[k])}</p>
              </div>
              <ProgressBar ratio={Math.max(0, a[k]) / posCash} tone="brand" />
            </div>
          );
        })}
        {G.map(([k, x]) => (
          <div key={k} className="flex items-center gap-3 py-2">
            <Coins size={16} className="text-muted" aria-hidden />
            <p className="min-w-0 flex-1 truncate">{x.name}</p>
            <p className="text-right font-display font-semibold">
              {gm(a[k])} g
              {price > 0 && <span className="block text-[13px] font-normal text-muted">≈ {rp(a[k] * price)}</span>}
            </p>
          </div>
        ))}
        {!B.length && !G.length && <p className="py-2 text-sm text-muted">Belum ada akun.</p>}

        <p className="mb-2 mt-5 border-t border-line pt-4 text-[13px] font-medium text-muted">Untuk apa</p>
        {pockets.map(([k, x]) => (
          <div key={k} className="py-2">
            <div className="flex items-center gap-3">
              <p className="min-w-0 flex-1 truncate">{x.name}</p>
              <p className={cx("font-display font-semibold", p[k] < 0 && "text-neg")}>{rp(p[k])}</p>
            </div>
            <ProgressBar ratio={Math.max(0, p[k]) / posPk} tone="brand" />
          </div>
        ))}
        {!pockets.length && <p className="py-2 text-sm text-muted">Belum ada kantong.</p>}
      </Card>

      {/* Hutang */}
      {debts.length > 0 && (
        <>
          <SectionTitle>Hutang</SectionTitle>
          <Card>
            <div className="flex items-baseline justify-between">
              <p className="font-display text-2xl font-bold">{rp(debtTotal - debtPaid)}</p>
              <p className="text-[13px] text-muted">dari {rp(debtTotal)} · {debtTotal ? Math.round((debtPaid / debtTotal) * 100) : 0}% lunas</p>
            </div>
            <ProgressBar ratio={debtTotal ? debtPaid / debtTotal : 0} />
            <div className="mt-3">
              {debts.map(([k, d]) => (
                <div key={k} className="flex items-center justify-between border-t border-line py-2 text-[15px] first:border-t-0">
                  <span className="truncate">{d.name}</span>
                  <span className="font-display font-semibold">{rp(d.total - d.paid)}</span>
                </div>
              ))}
            </div>
            <Link href="/hutang" className="mt-2 inline-block text-sm font-semibold text-brand underline underline-offset-4">Catat pembayaran</Link>
          </Card>
        </>
      )}
    </>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-panel p-3">
      <p className="text-[11px] opacity-70">{label}</p>
      <p className="font-display text-[15px] font-semibold leading-tight">{value}</p>
    </div>
  );
}

function TrendChart({ data }: { data: { m: string; income: number; expense: number }[] }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));
  const h = (v: number) => (v ? `${Math.max(4, (v / max) * 100)}%` : "2px");
  return (
    <div>
      <div className="mb-3 flex gap-4 text-[13px] text-muted">
        <span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-pos" /> Masuk</span>
        <span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-brand" /> Keluar</span>
      </div>
      <div className="flex h-32 items-end gap-3" role="img" aria-label="Pemasukan dan pengeluaran 6 bulan terakhir">
        {data.map((d) => (
          <div key={d.m} className="flex h-full flex-1 items-end justify-center gap-1">
            <div title={`Masuk ${rp(d.income)}`} className={cx("w-3.5 rounded-t-sm", d.income ? "bg-pos" : "bg-line")} style={{ height: h(d.income) }} />
            <div title={`Keluar ${rp(d.expense)}`} className={cx("w-3.5 rounded-t-sm", d.expense ? "bg-brand" : "bg-line")} style={{ height: h(d.expense) }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-3 text-[11px] text-muted">
        {data.map((d) => <span key={d.m} className="flex-1 text-center">{monthShort(d.m)}</span>)}
      </div>
    </div>
  );
}
