import { redirect } from "next/navigation";
import { Suspense } from "react";
import RegisterForm from "@/components/auth/RegisterForm";
import { isGoogleEnabled } from "@/lib/auth";
import { dashboardPaths } from "@/lib/roles";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Create an account" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect(dashboardPaths[user.role]);

  return (
    <>
      <h1 className="text-4xl">Create your account</h1>
      <p className="mt-3 mb-8 text-ink-2">Buy and download digital products from independent creators.</p>
      <Suspense>
        <RegisterForm googleEnabled={isGoogleEnabled} />
      </Suspense>
    </>
  );
}
