import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireUser } from "@/lib/session";

export const metadata = { title: { default: "Dashboard", template: "%s | PixelMart Dashboard" } };

// Every dashboard page needs a signed-in user; each role folder checks the role as well
export default async function DashboardLayout({ children }) {
  const user = await requireUser("/dashboard");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
