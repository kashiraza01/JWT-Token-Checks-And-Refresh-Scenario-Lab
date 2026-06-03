import type { Metadata } from "next";
import { JetBrains_Mono, Orbitron } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "JWT Hardening Lab",
  description:
    "Production-grade JWT rotation engine with Redis-backed breach detection",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jetbrains.variable} ${orbitron.variable} h-full dark`}
    >
      <body className="min-h-full flex flex-col bg-terminal-bg text-terminal-text antialiased">
        {children}
      </body>
    </html>
  );
}
