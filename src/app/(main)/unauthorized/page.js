import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSessionUser } from "@/lib/session";
import { dashboardPaths, roleLabels } from "@/lib/roles";

export const metadata = { title: "Access Denied" };

export default async function UnauthorizedPage() {
  const user = await getSessionUser();
  return (
    <div className="shell py-20 md:py-28">
      <div className="ticks mx-auto max-w-xl bg-paper-2/60 p-8 text-center">
        <ShieldAlert className="mx-auto size-10 text-warn" />
        <p className="num mt-4 text-sm text-steel">403</p>
        <h1 className="mt-1 text-4xl">You don&apos;t have access to this page</h1>
        <p className="mt-3 text-ink-2">
          {user ? `This page is for a different role. You are signed in as a ${roleLabels[user.role]?.toLowerCase() || "user"}.` : "Please log in with an account that has access."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {user ? <Button render={<Link href={dashboardPaths[user.role] || "/"} />}>Go to your dashboard</Button> : <Button render={<Link href="/login" />}>Log in</Button>}
          <Button variant="outline" render={<Link href="/" />}>Back to home</Button>
        </div>
      </div>
    </div>
  );
}
