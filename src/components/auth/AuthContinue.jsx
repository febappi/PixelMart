"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import ScanLoader from "@/components/shared/ScanLoader";

const AuthContinue = ({ to, name }) => {
  const router = useRouter();
  useEffect(() => {
    if (sessionStorage.getItem("pixelmart_auth_toast")) {
      sessionStorage.removeItem("pixelmart_auth_toast");
      toast.success(`Signed in with Google. Welcome, ${name.split(" ")[0]}.`);
    }
    router.replace(to);
  }, [router, to, name]);

  return (
    <main className="flex min-h-svh items-center justify-center">
      <ScanLoader label="Signing you in" />
    </main>
  );
};

export default AuthContinue;
