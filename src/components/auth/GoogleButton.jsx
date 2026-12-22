"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12Z" />
  </svg>
);

// Google sign in works for new and existing accounts. New Google accounts start as buyers.
const GoogleButton = ({ redirectTo, label = "Continue with Google", enabled = true }) => {
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    if (!enabled) {
      toast.error("Google sign in is not set up yet. Please use email and password.");
      return;
    }
    setLoading(true);
    // A note for the page we land on, so it can welcome the user back
    sessionStorage.setItem("pixelmart_auth_toast", "google");
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `/auth/continue?redirect=${encodeURIComponent(redirectTo || "")}`,
      errorCallbackURL: "/login",
    });
    if (error) {
      sessionStorage.removeItem("pixelmart_auth_toast");
      toast.error(error.message || "Google sign in failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Button type="button" variant="outline" size="lg" className="w-full" onClick={signIn} disabled={loading}>
      <GoogleMark />
      {loading ? "Opening Google…" : label}
    </Button>
  );
};

export default GoogleButton;
