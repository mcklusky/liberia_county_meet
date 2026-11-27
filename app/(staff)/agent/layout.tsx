import { requireArea } from "@/lib/session";

export default async function AreaLayout({ children }: { children: React.ReactNode }) {
  await requireArea("/agent");
  return <>{children}</>;
}