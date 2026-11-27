import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
import "./modern.css";
import "./home.css";
import "./pages.css";
import "./brand.css";
import "./mobile.css";

export const metadata: Metadata = {
  title: "National County Sports Meet | 2026/27",
  description: "Fixtures, results, standings and stories from the National County Sports Meet in Liberia.",
};

// Shared document shell only. The public site and the staff workspace each have their own layout:
// app/(site)/layout.tsx and app/(staff)/layout.tsx.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
