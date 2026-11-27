import type { Metadata } from "next";
// The staff tools keep the original stylesheet stack; the public site has its own (app/(site)/site.css).
import "../globals.css";
import "../theme.css";
import "../modern.css";
import "../home.css";
import "../pages.css";
import "../brand.css";
import { StaffTopbar } from "@/components/staff-topbar";
import { getCurrentUser } from "@/lib/session";

// Staff tools should never appear in search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Staff workspace: its own compact top bar, no public header/footer. */
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return <div className="staff-shell"><StaffTopbar user={user} /><main>{children}</main></div>;
}
