"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase as sb } from "@/lib/supabase";
import { toState } from "@/lib/calc";
import { cap } from "@/lib/format";
import type { State } from "@/lib/types";

interface StoreCtx {
  S: State;
  me: string;
  displayName: string;
  set: (key: string, value: unknown) => Promise<void>;
  del: (key: string) => Promise<void>;
  toast: (msg: string) => void;
  signOut: () => Promise<void>;
}

const Ctx = createContext<StoreCtx | null>(null);

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore harus dipakai di dalam StoreProvider");
  return c;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [me, setMe] = useState("");
  const [docs, setDocs] = useState<Record<string, any>>({});
  const [msg, setMsg] = useState("");
  const hid = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2600);
  }, []);

  useEffect(() => {
    let alive = true;
    let channel: RealtimeChannel | null = null;

    (async () => {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { router.replace("/login"); return; }

      setMe((session.user.email ?? "").split("@")[0]);

      const { data: m } = await sb.from("members").select("household_id").limit(1);
      hid.current = m?.[0]?.household_id ?? null;
      if (!hid.current) toast("Akunmu belum terdaftar di keluarga. Cek langkah SQL.");

      const { data } = await sb.from("docs").select("id,data");
      if (!alive) return;
      setDocs(Object.fromEntries((data ?? []).map((r) => [r.id, r.data])));
      setReady(true);

      channel = sb
        .channel("docs")
        .on("postgres_changes", { event: "*", schema: "public", table: "docs" }, (p) => {
          setDocs((prev) => {
            const next = { ...prev };
            if (p.eventType === "DELETE") delete next[(p.old as { id: string }).id];
            else next[(p.new as { id: string }).id] = (p.new as { data: unknown }).data;
            return next;
          });
        })
        .subscribe();
    })();

    return () => {
      alive = false;
      if (channel) sb.removeChannel(channel);
    };
  }, [router, toast]);

  const set = useCallback(async (key: string, value: unknown) => {
    setDocs((p) => ({ ...p, [key]: value }));
    if (!hid.current) return toast("Akun belum terdaftar di keluarga");
    const { error } = await sb.from("docs").upsert({
      id: key, household_id: hid.current, data: value, updated_at: new Date().toISOString(),
    });
    if (error) toast("Gagal menyimpan");
  }, [toast]);

  const del = useCallback(async (key: string) => {
    setDocs((p) => { const n = { ...p }; delete n[key]; return n; });
    const { error } = await sb.from("docs").delete().eq("id", key);
    if (error) toast("Gagal menghapus");
  }, [toast]);

  const signOut = useCallback(async () => {
    await sb.auth.signOut();
    router.replace("/login");
  }, [router]);

  const S = useMemo(() => toState(docs), [docs]);

  const value = useMemo<StoreCtx>(
    () => ({ S, me, displayName: cap(me), set, del, toast, signOut }),
    [S, me, set, del, toast, signOut]
  );

  return (
    <Ctx.Provider value={value}>
      {ready ? children : (
        <div className="flex min-h-dvh items-center justify-center text-sm text-muted">Memuat data…</div>
      )}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-24 left-1/2 z-50 max-w-[90%] -translate-x-1/2 rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-bg transition-opacity md:bottom-8 ${msg ? "opacity-100" : "opacity-0"}`}
      >
        {msg}
      </div>
    </Ctx.Provider>
  );
}
