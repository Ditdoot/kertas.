import type { Metadata } from "next";
import { Fraunces, Karla, Caveat, Space_Mono } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/locale-provider";
import { getLocale } from "@/lib/i18n/server";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Karla({
  subsets: ["latin"],
  variable: "--font-body",
});

const script = Caveat({
  subsets: ["latin"],
  variable: "--font-script",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "kertas. — surat kecil, dikirim pelan",
  description:
    "Tulis surat sebagai kartu lucu yang bisa dikustomisasi: kertas, font, stiker. Simpan draf, kirim privat, publik, atau ke satu orang.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <body
        className={`${display.variable} ${body.variable} ${script.variable} ${mono.variable} font-body antialiased`}
      >
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
