import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  weight: ["600", "700"],
  variable: "--font-fredoka",
  subsets: ["latin"],
});

const nunito = Nunito({
  weight: ["500", "600", "700", "800"],
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BeHealth — Keseimbangan Hidup Digital Sehari-hari",
  description:
    "BeHealth membantu kamu menjaga kesehatan mata, tubuh, asupan air, dan ketenangan pikiran setiap hari tanpa rasa terbebani.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
