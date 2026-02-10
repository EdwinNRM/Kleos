import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Kleos | Presença Profissional",
  description: "Narrativa editorial de construção e visão técnica.",
};

import { Navigation } from "@/components/editorial/Navigation";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.variable} ${newsreader.variable} antialiased font-serif pt-12`}
      >
        <Navigation />
        {children}
      </body>
    </html>
  );
}
