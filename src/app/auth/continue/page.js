import { redirect } from "next/navigation";
import AuthContinue from "@/components/auth/AuthContinue";
import { dashboardPaths, safeRedirect } from "@/lib/roles";
import { getSessionUser } from "@/lib/session";

// Google sends people here after signing in; we pick their destination and show a welcome toast
export default async function AuthContinuePage({ searchParams }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?error=google_failed");
  const { redirect: back } = await searchParams;
  return <AuthContinue to={safeRedirect(back, dashboardPaths[user.role])} name={user.name} />;
}
