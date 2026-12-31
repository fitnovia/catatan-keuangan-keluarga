"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui";

const H = ({ id, children }: { id: string; children: ReactNode }) => (
  <h2 id={id} className="mb-2 mt-8 scroll-mt-6 font-display text-xl font-semibold text-ink first:mt-0">{children}</h2>
);
const P = ({ children }: { children: ReactNode }) => <p className="mt-2 leading-relaxed">{children}</p>;

export default function PanduanPage() {
  return (
    <Card>
      <H id="akun-kantong">Akun dan kantong 🎀</H>
      <P><b>Akun</b> adalah di mana uangnya berada (BCA, Cash, emas). <b>Kantong</b> adalah untuk apa uangnya (Uang Umi, Uang Risiko, Tabungan).
        Satu akun bisa berisi banyak kantong, dan satu kantong bisa tersebar di banyak akun. Di tab Dompet, tiap kantong menampilkan isinya di setiap akun.</P>
      <P>Contoh: Uang Umi di BCA Rp 1.700.000 dan di Cash Rp 100.000. Uang Risiko di BCA Rp 1.300.000 dan di Cash Rp 200.000.</P>

      <H id="mulai">Pertama kali 🌷</H>
      <P>1. Di tab Dompet, tambah akun (mis. BCA, Cash) dan kantong (mis. Uang Umi). 2. Ketuk angka di tiap kantong dan akun, lalu ketik isinya sekarang. Selisihnya tercatat otomatis. Selesai.</P>

      <H id="catat">Mencatat ✏️</H>
      <P><b>Keluar</b> dan <b>Masuk</b>: isi jumlah, pilih kantong lalu akunnya, Simpan. <b>Pindah</b> dipakai untuk tarik tunai (ganti akun tujuan saja) dan memindahkan uang antar kantong (ganti kantong tujuan saja).</P>

      <H id="kalkulator">Rumus di kolom angka</H>
      <P>Di kolom rupiah, tulis = lalu hitungannya, misalnya =1000000-300000, lalu tekan Enter. Kalkulator juga ada di menu.</P>

      <H id="hutang">Hutang 💝</H>
      <P>Catat total dan yang sudah dibayar. Saat membayar, pilih akun dan kantong kalau ingin saldonya ikut berkurang.</P>

      <H id="berdua">Berdua 👫</H>
      <P>Kalian berdua melihat data yang sama. Tiap catatan menampilkan siapa yang mencatat, dan perubahan muncul langsung di HP satunya.</P>
    </Card>
  );
}
