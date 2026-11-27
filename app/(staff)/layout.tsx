import type { Metadata } from "next";
import { StaffTopbar } from "@/components/staff-topbar";
import { getCurrentUser } from "@/lib/session";

// Staff tools should never appear in search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Staff workspace: its own compact top bar, no public header/footer. */
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return <div className="staff-shell"><StaffTopbar user={user} /><main>{children}</main></div>;
}
