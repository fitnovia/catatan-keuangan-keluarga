"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase as sb, LOGIN_DOMAIN } from "@/lib/supabase";
import { Button, Card, inputCls, labelCls } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => { if (data.session) router.replace("/dashboard"); });
  }, [router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const user = u.trim().toLowerCase();
    if (!user || !p) return;
    setBusy(true); setErr("");
    const { error } = await sb.auth.signInWithPassword({ email: user + LOGIN_DOMAIN, password: p });
    if (error) { setErr("Username atau password salah."); setBusy(false); return; }
    router.replace("/dashboard");
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Keuangan Keluarga</h1>
        <p className="mb-6 mt-1 text-muted">Masuk untuk melihat catatan bersama.</p>
        <Card>
          <form onSubmit={submit}>
            <label htmlFor="u" className="block text-[13px] font-medium text-muted">Username</label>
            <input id="u" value={u} onChange={(e) => setU(e.target.value)} autoCapitalize="none" autoComplete="username" className={inputCls} />
            <label htmlFor="p" className={labelCls}>Password</label>
            <input id="p" type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" className={inputCls} />
            {err && <p role="alert" className="mt-3 text-sm text-neg">{err}</p>}
            <Button type="submit" disabled={busy}>{busy ? "Memproses…" : "Masuk"}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
