import { redirect } from "next/navigation";
import { dashboardPaths } from "@/lib/roles";
import { requireUser } from "@/lib/session";

export default async function DashboardIndex() {
  const user = await requireUser("/dashboard");
  redirect(dashboardPaths[user.role]);
}
