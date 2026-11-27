import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";

// One family; the condensed width (wdth axis) is the scoreboard voice, normal width is the reading voice.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f", display: "swap" });

export const metadata: Metadata = {
  title: "National County Sports Meet | 2026/27",
  description: "Fixtures, results, standings and stories from the National County Sports Meet in Liberia.",
};
export const viewport: Viewport = { themeColor: "#061a33" };

// Shared document shell only. Public site and staff workspace each load their own styles:
// app/(site)/layout.tsx and app/(staff)/layout.tsx.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={archivo.variable}><body>{children}</body></html>;
}
