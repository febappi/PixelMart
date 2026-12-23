"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import Panel from "@/components/dashboard/Panel";
import Field from "@/components/shared/Field";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";

const RequestForm = ({ previous, onSent }) => {
  const [values, setValues] = useState({
    legalName: previous?.legalName || "",
    country: previous?.country || "",
    proofUrl: previous?.proofUrl || "",
    statement: previous?.statement || "",
  });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (values.legalName.trim().length < 3) return setError("Enter your full name.");
    if (values.country.trim().length < 2) return setError("Enter your country.");
    if (!/^https?:\/\/\S+\.\S+/i.test(values.proofUrl.trim())) return setError("Add a link that shows your work, starting with https://.");
    if (values.statement.trim().length < 20) return setError("Tell us how the link proves it is you, in at least 20 characters.");
    setError("");
    setSending(true);
    try {
      toast.success((await apiFetch("/verifications", { method: "POST", auth: true, body: values })).message);
      onSent();
    } catch (requestError) {
      setError(requestError.message);
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-5 grid gap-5 md:grid-cols-2" noValidate>
      <Field label="Full name" htmlFor="verify-name" hint="Only admins see this.">
        <Input id="verify-name" value={values.legalName} onChange={set("legalName")} maxLength={80} autoComplete="name" />
      </Field>
      <Field label="Country" htmlFor="verify-country">
        <Input id="verify-country" value={values.country} onChange={set("country")} maxLength={60} autoComplete="country-name" />
      </Field>
      <Field label="Link to your work" htmlFor="verify-proof" hint="A portfolio, GitHub, Behance or Dribbble page that is yours." className="md:col-span-2">
        <Input id="verify-proof" type="url" value={values.proofUrl} onChange={set("proofUrl")} maxLength={300} placeholder="https://" />
      </Field>
      <Field label="How does this link prove it is you?" htmlFor="verify-statement" className="md:col-span-2">
        <Textarea id="verify-statement" rows={3} value={values.statement} onChange={set("statement")} maxLength={400} placeholder="The same name and email are on the page, and it shows the products I sell here." />
      </Field>
      {error && <p className="text-sm text-danger md:col-span-2" role="alert">{error}</p>}
      <div className="md:col-span-2">
        <Button type="submit" disabled={sending}>{sending ? "Sending…" : "Send request"}</Button>
      </div>
    </form>
  );
};

// A seller asks for the verified badge here and follows the decision
const VerificationPanel = () => {
  const { data, error, reload } = useApi("/verifications/me");
  const request = data?.verification;
  if (error) return null;

  return (
    <Panel title="Verified seller badge" description="Shows buyers that PixelMart has checked who you are." action={request?.status === "approved" && <VerifiedBadge withLabel />} className="mt-6">
      {!data ? (
        <Skeleton className="h-24 w-full bg-paper-3" />
      ) : request?.status === "approved" ? (
        <p className="text-ink-2">You are verified since {formatDate(request.reviewedAt)}. The badge shows on your public profile and on every product.</p>
      ) : request?.status === "pending" ? (
        <p className="text-ink-2">Your request from {formatDate(request.submittedAt)} is waiting for an admin. You will see the decision in your notifications.</p>
      ) : (
        <>
          {request?.status === "rejected" ? (
            <p className="text-ink-2">Your last request was declined: <span className="text-danger">{request.reason}</span> You can fix it and send it again.</p>
          ) : (
            <p className="text-ink-2">Send one link that shows your work. Please don&apos;t send ID cards or other private documents.</p>
          )}
          <RequestForm key={request?.submittedAt || "new"} previous={request} onSent={reload} />
        </>
      )}
    </Panel>
  );
};

export default VerificationPanel;
