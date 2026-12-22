"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, Circle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Field from "@/components/shared/Field";
import ImageInput from "@/components/shared/ImageInput";
import { authClient } from "@/lib/auth-client";
import { isValidEmail, passwordError, passwordRules } from "@/lib/password";
import { safeRedirect } from "@/lib/roles";
import { cn } from "@/lib/utils";
import GoogleButton from "./GoogleButton";
import PasswordInput from "./PasswordInput";

const RegisterForm = ({ googleEnabled }) => {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirect(params.get("redirect"), "");
  const [values, setValues] = useState({ name: "", email: "", image: "", password: "" });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const errors = {
    name: values.name.trim().length < 2 ? "Enter your name (at least 2 characters)." : "",
    email: !values.email ? "Enter your email." : !isValidEmail(values.email) ? "Enter a valid email address." : "",
    image: values.image && !/^https?:\/\/\S+$/.test(values.image) ? "Use a link that starts with http:// or https://." : "",
    password: passwordError(values.password) || "",
  };

  const submit = async (event) => {
    event.preventDefault();
    setTouched({ name: true, email: true, image: true, password: true });
    if (Object.values(errors).some(Boolean)) return;
    setLoading(true);
    setError("");
    const { error: signUpError } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      image: values.image || undefined,
    });
    if (signUpError) {
      setError(signUpError.status === 422 || /exist/i.test(signUpError.message || "") ? "An account with this email already exists. Log in instead." : signUpError.message || "Registration failed.");
      setLoading(false);
      return;
    }
    toast.success("Your account is ready. Welcome to PixelMart.");
    router.push(redirectTo || "/dashboard/buyer");
    router.refresh();
  };

  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  const blur = (key) => () => setTouched({ ...touched, [key]: true });

  return (
    <div className="space-y-6">
      <GoogleButton redirectTo={redirectTo} label="Sign up with Google" enabled={googleEnabled} />
      <div className="flex items-center gap-3 text-sm text-steel">
        <span className="h-px flex-1 bg-rule" /> or with email <span className="h-px flex-1 bg-rule" />
      </div>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Full name" htmlFor="name" error={touched.name && errors.name}>
          <Input id="name" autoComplete="name" value={values.name} onChange={set("name")} onBlur={blur("name")} aria-invalid={Boolean(touched.name && errors.name)} />
        </Field>
        <Field label="Email" htmlFor="email" error={touched.email && errors.email}>
          <Input id="email" type="email" autoComplete="email" value={values.email} onChange={set("email")} onBlur={blur("email")} aria-invalid={Boolean(touched.email && errors.email)} />
        </Field>
        <Field label="Profile photo" htmlFor="image" optional error={touched.image && errors.image} hint="Upload a photo or paste an image link.">
          <ImageInput id="image" round value={values.image} onChange={(image) => setValues({ ...values, image })} invalid={Boolean(touched.image && errors.image)} />
        </Field>
        <Field label="Password" htmlFor="password" error={touched.password && values.password === "" ? "Create a password." : ""}>
          <PasswordInput id="password" autoComplete="new-password" value={values.password} onChange={set("password")} onBlur={blur("password")} aria-invalid={Boolean(touched.password && errors.password)} aria-describedby="password-rules" />
          <ul id="password-rules" className="mt-1 grid gap-1 text-sm sm:grid-cols-3">
            {passwordRules.map((rule) => {
              const ok = rule.test(values.password);
              return (
                <li key={rule.id} className={cn("flex items-center gap-1.5", ok ? "text-lime" : touched.password ? "text-danger" : "text-steel")}>
                  {ok ? <Check className="size-3.5" /> : <Circle className="size-3" />}
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </Field>
        {error && <p className="rounded-[4px] border border-danger/40 bg-danger/5 px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "Creating account…" : "Create account"}</Button>
        <p className="text-sm text-steel">New accounts start as buyers. You can apply to sell from your dashboard.</p>
      </form>
      <p className="text-center text-ink-2">
        Already have an account?{" "}
        <Link href={`/login${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`} className="text-lime hover:underline">Log in</Link>
      </p>
    </div>
  );
};

export default RegisterForm;
