import type { Metadata, Viewport } from "next";
import { Quicksand, Fredoka } from "next/font/google";
import "./globals.css";

const sans = Quicksand({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-sans" });
const display = Fredoka({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Dompet Keluarga",
  description: "Catatan keuangan keluarga yang dikelola berdua.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${display.variable}`}>
      <body className="font-sans text-base leading-normal">{children}</body>
    </html>
  );
}
