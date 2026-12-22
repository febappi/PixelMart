"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Field from "@/components/shared/Field";
import { authClient } from "@/lib/auth-client";
import { isValidEmail } from "@/lib/password";
import { dashboardPaths, safeRedirect } from "@/lib/roles";
import GoogleButton from "./GoogleButton";
import PasswordInput from "./PasswordInput";

const googleErrors = {
  account_not_linked: "This email already has an account that could not be linked. Log in with your password.",
  access_denied: "Google sign in was cancelled.",
  banned: "Your account has been blocked. Please contact support.",
};

const LoginForm = ({ googleEnabled }) => {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirect(params.get("redirect"), "");
  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const urlError = params.get("error");
  useEffect(() => {
    if (urlError) toast.error(googleErrors[urlError] || "Google sign in did not finish. Please try again.");
  }, [urlError]);

  const errors = {
    email: !values.email ? "Enter your email." : !isValidEmail(values.email) ? "Enter a valid email address." : "",
    password: !values.password ? "Enter your password." : "",
  };

  const submit = async (event) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    if (errors.email || errors.password) return;
    setLoading(true);
    setError("");
    const { data, error: signInError } = await authClient.signIn.email({ email: values.email.trim(), password: values.password });
    if (signInError) {
      setError(signInError.status === 403 ? signInError.message : "Invalid email or password.");
      setLoading(false);
      return;
    }
    toast.success(`Welcome back, ${data.user.name.split(" ")[0]}.`);
    router.push(redirectTo || dashboardPaths[data.user.role] || "/");
    router.refresh();
  };

  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  const blur = (key) => () => setTouched({ ...touched, [key]: true });

  return (
    <div className="space-y-6">
      <GoogleButton redirectTo={redirectTo} enabled={googleEnabled} />
      <div className="flex items-center gap-3 text-sm text-steel">
        <span className="h-px flex-1 bg-rule" /> or with email <span className="h-px flex-1 bg-rule" />
      </div>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Email" htmlFor="email" error={touched.email && errors.email}>
          <Input id="email" type="email" autoComplete="email" value={values.email} onChange={set("email")} onBlur={blur("email")} aria-invalid={Boolean(touched.email && errors.email)} />
        </Field>
        <Field label="Password" htmlFor="password" error={touched.password && errors.password}>
          <PasswordInput id="password" autoComplete="current-password" value={values.password} onChange={set("password")} onBlur={blur("password")} aria-invalid={Boolean(touched.password && errors.password)} />
        </Field>
        {error && <p className="rounded-[4px] border border-danger/40 bg-danger/5 px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "Logging in…" : "Log in"}</Button>
      </form>
      <p className="text-center text-ink-2">
        New to PixelMart?{" "}
        <Link href={`/register${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`} className="text-lime hover:underline">Create an account</Link>
      </p>
    </div>
  );
};

export default LoginForm;
