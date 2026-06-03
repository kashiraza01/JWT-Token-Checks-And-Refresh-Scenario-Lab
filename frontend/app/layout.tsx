import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en" className="h-full dark">
      <body className="min-h-full flex flex-col bg-terminal-bg text-terminal-text antialiased">
        {children}
      </body>
    </html>
  );
}
