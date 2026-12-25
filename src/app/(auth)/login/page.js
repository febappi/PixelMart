import { redirect } from "next/navigation";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";
import { isGoogleEnabled } from "@/lib/auth";
import { dashboardPaths, safeRedirect } from "@/lib/roles";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Log In" };

export default async function LoginPage({ searchParams }) {
  const user = await getSessionUser();
  const { redirect: back } = await searchParams;
  if (user) redirect(safeRedirect(back, dashboardPaths[user.role]));

  return (
    <>
      <h1 className="text-4xl">Log in</h1>
      <p className="mt-3 mb-8 text-ink-2">Welcome back. Log in to buy, download and manage your products.</p>
      <Suspense>
        <LoginForm googleEnabled={isGoogleEnabled} />
      </Suspense>
    </>
  );
}
