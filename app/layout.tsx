import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono, Figtree } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const figtree = Figtree({subsets:['latin'],variable:'--font-sans'});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "EngineerOS",
  description:
    "A personal operating system for a Front-End Engineer's learning journey.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cn("dark", "font-sans", figtree.variable)}>
      <body className={`${figtree.variable} ${display.variable} ${mono.variable} font-sans`}>
        {children}
      </body>
    </html>
  );
}
