"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui";

const TOC: [string, string][] = [
  ["akun-kantong", "Akun vs kantong"],
  ["mulai", "Pertama kali"],
  ["catat", "Mencatat"],
  ["cek-saldo", "Cek saldo"],
  ["kalkulator", "Kalkulator & rumus"],
  ["dashboard", "Dashboard & batas"],
  ["hutang", "Hutang"],
  ["berdua", "Berdua"],
];

function H({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={id} className="mb-3 mt-10 scroll-mt-6 font-display text-[22px] font-bold tracking-tight text-ink">{children}</h2>;
}
function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 leading-relaxed">{children}</p>;
}
function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-4 rounded-md border border-line bg-bg p-3.5 text-[15px] leading-relaxed">
      <p className="font-semibold text-ink">{title}</p>
      <div className="mt-1 text-ink/85">{children}</div>
    </div>
  );
}
function Li({ children }: { children: ReactNode }) {
  return <li className="leading-relaxed">{children}</li>;
}

const ROWS: [string, string, string, string][] = [
  ["BCA", "700.000", "2.300.000", "3.000.000"],
  ["Cash", "0", "200.000", "200.000"],
];

export default function PanduanPage() {
  return (
    <div className="text-[16px] text-ink/90">
      <p className="leading-relaxed">
        Aplikasi ini mencatat uang dari dua sisi sekaligus: <b>di mana</b> uangnya (akun) dan <b>untuk apa</b> uangnya (kantong).
        Begitu bagian itu jelas, sisanya mudah.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {TOC.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:border-muted">
            {label}
          </a>
        ))}
      </div>

      <H id="akun-kantong">Akun vs kantong</H>
      <Card>
        <ul className="space-y-3">
          <Li><b>Akun</b> adalah tempat uangnya berada: rekening BCA, dompet cash, tabungan emas. Angkanya harus sama dengan saldo di m-banking atau dompetmu.</Li>
          <Li><b>Kantong</b> adalah jatah uangnya: uang saya, uang bulanan, tabungan rumah, uang anak. Kantong tidak ada di bank mana pun, ini hanya pembagian di catatan.</Li>
        </ul>
        <P>
          Setiap rupiah punya dua label. Rp 700.000 di BCA yang kamu sisihkan untuk dirimu sendiri berarti:
          akun <b>BCA</b>, kantong <b>Uang saya</b>. Satu akun boleh berisi beberapa kantong, dan satu kantong boleh tersebar di beberapa akun.
        </P>

        <p className="mt-5 text-[13px] font-medium text-muted">Contoh (angka hanya ilustrasi). Baris adalah akun, kolom adalah kantong.</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[440px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="py-2 pr-3 font-medium"> </th>
                <th className="px-3 py-2 text-right font-medium">Uang saya</th>
                <th className="px-3 py-2 text-right font-medium">Uang bulanan</th>
                <th className="py-2 pl-3 text-right font-medium">Total akun</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([a, x, y, t]) => (
                <tr key={a} className="border-b border-line">
                  <th className="py-2.5 pr-3 text-left font-semibold">{a}</th>
                  <td className="px-3 text-right font-display text-base">{x}</td>
                  <td className="px-3 text-right font-display text-base">{y}</td>
                  <td className="pl-3 text-right font-display text-base font-semibold">{t}</td>
                </tr>
              ))}
              <tr>
                <th className="py-2.5 pr-3 text-left font-semibold">Total kantong</th>
                <td className="px-3 text-right font-display text-base font-semibold">700.000</td>
                <td className="px-3 text-right font-display text-base font-semibold">2.500.000</td>
                <td className="pl-3 text-right font-display text-base font-bold">3.200.000</td>
              </tr>
            </tbody>
          </table>
        </div>
        <P>
          Di tabel itu, BCA berisi dua kantong sekaligus (uang saya dan uang bulanan), sedangkan Uang bulanan tersebar di dua akun (BCA dan Cash).
          Total semua akun selalu sama dengan total semua kantong, hanya cara membaginya yang berbeda.
        </P>
        <Note title="Cara cepat memastikan benar">
          Akun benar kalau saldonya cocok dengan m-banking. Kantong benar kalau jatahnya cocok dengan niatmu.
          Pengecualian: akun emas dihitung dalam gram dan tidak punya kantong.
        </Note>
      </Card>

      <H id="mulai">Pertama kali memakai</H>
      <Card>
        <P>Buka <Link href="/saldo" className="font-semibold text-brand underline underline-offset-4">Saldo</Link>, lalu tekan <b>Atur akun, kantong &amp; saldo awal</b>. Ada tiga langkah, urutannya penting:</P>
        <ol className="mt-3 list-decimal space-y-3 pl-5">
          <Li><b>Tambah akun.</b> Contoh: BCA (jenis Rekening bank) dan Cash (jenis Cash). Kalau punya tabungan emas, tambahkan jenis Emas.</Li>
          <Li><b>Tambah kantong.</b> Contoh: Uang saya dan Uang bulanan. Ada tombol saran nama di atas kolomnya.</Li>
          <Li>
            <b>Isi saldo awal, satu kombinasi sekali isi.</b> Pilih akun, pilih kantong, isi jumlah, lalu simpan.
            Untuk contoh di atas, BCA diisi dua kali: BCA + Uang saya = 700.000, lalu BCA + Uang bulanan = 2.300.000.
            Akun emas cukup diisi gramnya.
          </Li>
        </ol>
        <Note title="Setelah itu">
          Total uang di panel atas halaman Saldo harus sama dengan jumlah saldo asli di rekening dan dompetmu.
          Kalau beda, pakai Cek saldo (lihat bagian di bawah).
        </Note>
      </Card>

      <H id="catat">Mencatat sehari-hari</H>
      <Card>
        <P>Semua pencatatan lewat tab <Link href="/catat" className="font-semibold text-brand underline underline-offset-4">Catat</Link>. Ada empat jenis:</P>
        <ul className="mt-3 space-y-3">
          <Li><b>Keluar.</b> Isi jumlah, pilih kategori, lalu akun dan kantong yang dipakai. Akun dan kantong itu berkurang sekaligus. Catatan yang sering kamu pakai muncul sebagai tombol kecil, sekali ketuk langsung mengisi jumlah, kategori, akun, dan kantong terakhir.</Li>
          <Li><b>Masuk.</b> Untuk gaji atau uang masuk lain. Akun dan kantong yang kamu pilih bertambah sekaligus.</Li>
          <Li><b>Pindah, antar akun.</b> Untuk tarik tunai atau transfer ke rekening sendiri. Uangnya pindah tempat, jatah kantongnya tidak berubah. Contoh: tarik Rp 200.000 dari BCA ke Cash, BCA turun, Cash naik, kantong tetap.</Li>
          <Li><b>Pindah, antar kantong.</b> Untuk menggeser jatah. Contoh: Rp 100.000 dari Uang bulanan ke Uang saya. Tidak ada uang yang keluar dari mana pun, hanya labelnya yang pindah.</Li>
          <Li><b>Emas.</b> Pilih Beli atau Jual, isi gram dan total harganya. Untuk beli, akun pembayaran boleh dikosongkan kalau tidak mau memotong saldo.</Li>
        </ul>
        <Note title="Salah catat?">
          Tekan tanda ✕ di sebelah transaksi, lalu tekan lagi saat berubah jadi “Hapus?”. Kalau tidak ditekan dalam 3 detik, otomatis batal. Hapus lalu catat ulang yang benar.
        </Note>
      </Card>

      <H id="cek-saldo">Cek saldo</H>
      <Card>
        <P>Dipakai kalau saldo di aplikasi berbeda dengan saldo asli, misalnya ada transaksi yang lupa dicatat.</P>
        <ol className="mt-3 list-decimal space-y-3 pl-5">
          <Li>Di Saldo, ketik saldo asli dari m-banking pada kolom di bawah nama akun.</Li>
          <Li>Tekan <b>Cek saldo</b>. Aplikasi menampilkan selisihnya.</Li>
          <Li>Kalau mau menyesuaikan, tekan tombol yang sekarang bertuliskan <b>Koreksi</b>. Dalam 5 detik, kalau tidak ditekan, otomatis batal.</Li>
        </ol>
        <Note title="Yang perlu diingat">
          Koreksi hanya menyesuaikan akun, tidak menyentuh kantong, dan tidak dihitung sebagai pemasukan atau pengeluaran di Ringkasan.
          Kalau kamu ingat transaksi yang terlewat, lebih baik catat dulu transaksinya, baru koreksi sisanya.
        </Note>
      </Card>

      <H id="kalkulator">Kalkulator dan rumus</H>
      <Card>
        <P>
          Ada dua cara menghitung tanpa keluar dari aplikasi. Contoh kasusnya: saldo BCA Rp 1.000.000, di dalamnya ada uang saya Rp 300.000,
          jadi yang masuk ke kantong Uang belanja Rp 700.000.
        </P>
        <p className="mt-4 font-semibold text-ink">1. Rumus langsung di kolom jumlah (seperti Excel)</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <Li>Di kolom jumlah mana pun, ketuk tombol <b>=</b> di sisi kanan kolom. Kolomnya berganti ke keyboard lengkap dan terisi “=” beserta angka yang sudah ada.</Li>
          <Li>Tulis rumusnya, misalnya <b>=1000000-300000</b>. Di bawah kolom muncul hasilnya: = Rp 700.000.</Li>
          <Li>Tekan <b>Enter</b>, ketuk tombol centang, atau pindah ke kolom lain. Kolom otomatis berisi 700.000.</Li>
        </ol>
        <P>Di komputer, cukup ketik tanda <b>=</b> di awal kolom, tombolnya tidak perlu diketuk. Rumus bisa dipakai di jumlah catatan, saldo awal, cek saldo, hutang, batas anggaran, dan harga emas.</P>
        <p className="mt-5 font-semibold text-ink">2. Kalkulator biasa</p>
        <P>
          Ketuk ikon kalkulator di pojok kanan atas (di komputer: menu <b>Kalkulator</b> di sidebar). Tersedia tombol angka dan operator, atau ketik rumusnya langsung.
          Tombol <b>=</b> menjadikan hasil sebagai angka awal untuk hitungan berikutnya, dan <b>Salin hasil</b> menyalinnya supaya bisa ditempel di kolom jumlah.
        </P>
        <Note title="Aturan penulisan">
          Operator: + − × ÷ (atau * dan /). Persen: 10% berarti sepersepuluh, jadi 2000000*10% menghasilkan 200.000.
          Pakai <b>koma</b> untuk desimal (2,5) dan boleh memakai titik untuk ribuan (1.000.000). Kurung juga bisa, misalnya (1000000-300000)/2.
          Hasil di kolom jumlah dibulatkan ke rupiah dan tidak boleh minus.
        </Note>
      </Card>

      <H id="dashboard">Dashboard dan batas anggaran</H>
      <Card>
        <P>
          <Link href="/dashboard" className="font-semibold text-brand underline underline-offset-4">Dashboard</Link> adalah halaman yang cukup dilihat sekali untuk tahu kondisi bulan ini. Dari atas ke bawah:
        </P>
        <ul className="mt-3 space-y-3">
          <Li><b>Peringatan.</b> Muncul kalau ada kategori yang mendekati atau melewati batas, atau ada kantong dan akun yang minus. Kalau semuanya aman, muncul tanda centang.</Li>
          <Li><b>Panel gelap.</b> Total uang di rekening dan cash, pemasukan dan pengeluaran bulan ini, serta perkiraan pengeluaran sampai akhir bulan berdasarkan laju sekarang.</Li>
          <Li><b>Pengeluaran per kategori.</b> Batang hijau berarti aman, kuning berarti sudah 80% atau lebih dari batas, merah berarti sudah lewat.</Li>
          <Li><b>Grafik harian dan 6 bulan terakhir.</b> Untuk melihat hari yang boros dan tren bulan-bulan sebelumnya.</Li>
          <Li><b>Posisi uang.</b> Sebaran uang di tiap akun dan tiap kantong, plus nilai emas kalau harga per gram sudah diisi.</Li>
        </ul>
        <Note title="Mengaktifkan peringatan">
          Peringatan batas hanya bekerja untuk kategori yang sudah kamu beri batas. Buka{" "}
          <Link href="/ringkasan" className="font-semibold text-brand underline underline-offset-4">Ringkasan</Link>, lalu isi kolom Batas di samping tiap kategori.
          Peringatan “diperkirakan melewati batas” baru muncul mulai tanggal 5 setiap bulan, supaya tidak keliru di awal bulan.
        </Note>
      </Card>

      <H id="hutang">Hutang</H>
      <Card>
        <P>
          Di <Link href="/hutang" className="font-semibold text-brand underline underline-offset-4">Hutang</Link>, tambahkan nama, total, dan jumlah yang sudah terbayar.
          Saat membayar cicilan, isi jumlahnya lalu pilih akun sumbernya. Pembayaran itu otomatis tercatat sebagai pengeluaran kategori Tagihan &amp; cicilan.
          Kalau pilihan akunnya “tidak dicatat”, hanya sisa hutang yang berkurang dan saldomu tidak berubah.
        </P>
      </Card>

      <H id="berdua">Dipakai berdua</H>
      <Card>
        <P>
          Data tersimpan di cloud dan tersinkron langsung. Kalau satu orang mencatat, HP yang satunya ikut berubah tanpa perlu refresh.
          Nama pencatat tampil di tiap transaksi, jadi mudah melacak siapa yang mencatat apa.
        </P>
      </Card>
    </div>
  );
}
