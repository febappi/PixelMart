"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import EmptyState from "@/components/shared/EmptyState";
import Field from "@/components/shared/Field";
import NativeSelect from "@/components/shared/NativeSelect";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";

const specialties = ["Website templates", "UI kits", "Source code", "Graphics", "Illustrations", "E-books", "Presentation templates", "Fonts", "Several of these"];
const experiences = [
  { value: "new", label: "I am new to selling" },
  { value: "some", label: "I have sold a few products" },
  { value: "experienced", label: "I sell on other marketplaces" },
];

const ApplicationForm = ({ previous, onSubmitted }) => {
  const [values, setValues] = useState({
    storeName: previous?.storeName || "",
    storeDescription: previous?.storeDescription || "",
    specialty: previous?.specialty || "",
    portfolioUrl: previous?.portfolioUrl || "",
    phone: previous?.phone || "",
    experience: previous?.experience || "",
  });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const errors = {
    storeName: values.storeName.trim().length < 2 ? "Store name must be 2 to 60 characters." : "",
    storeDescription: values.storeDescription.trim().length < 30 ? `Describe your store in at least 30 characters (${values.storeDescription.trim().length}/30).` : "",
    specialty: !values.specialty ? "Choose what you will sell." : "",
    portfolioUrl: values.portfolioUrl && !/^https?:\/\/\S+$/.test(values.portfolioUrl) ? "Use a link that starts with https://." : "",
    phone: !/^\+?[\d\s()-]{7,20}$/.test(values.phone.trim()) ? "Enter a valid phone number." : "",
    experience: !values.experience ? "Choose your selling experience." : "",
  };

  const submit = async (event) => {
    event.preventDefault();
    setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])));
    if (Object.values(errors).some(Boolean)) return;
    setSaving(true);
    setError("");
    try {
      const data = await apiFetch("/seller-applications", { method: "POST", auth: true, body: values });
      toast.success(data.message);
      onSubmitted();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  const show = (key) => (touched[key] ? errors[key] : "");

  return (
    <form onSubmit={submit} className="grid gap-5 md:grid-cols-2" noValidate>
      <Field label="Store name" htmlFor="storeName" error={show("storeName")}>
        <Input id="storeName" maxLength={60} value={values.storeName} onChange={set("storeName")} onBlur={() => setTouched({ ...touched, storeName: true })} />
      </Field>
      <Field label="Phone" htmlFor="phone" error={show("phone")} hint="Only our team sees this.">
        <Input id="phone" type="tel" value={values.phone} onChange={set("phone")} onBlur={() => setTouched({ ...touched, phone: true })} placeholder="+880 1700 000000" />
      </Field>
      <Field label="Store description" htmlFor="storeDescription" className="md:col-span-2" error={show("storeDescription")}>
        <Textarea id="storeDescription" rows={4} maxLength={600} value={values.storeDescription} onChange={set("storeDescription")} onBlur={() => setTouched({ ...touched, storeDescription: true })} placeholder="What do you make, who is it for, and what makes it good?" />
      </Field>
      <Field label="What will you sell?" htmlFor="specialty" error={show("specialty")}>
        <NativeSelect id="specialty" value={values.specialty} onChange={set("specialty")}>
          <option value="">Choose one</option>
          {specialties.map((item) => <option key={item} value={item}>{item}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Selling experience" htmlFor="experience" error={show("experience")}>
        <NativeSelect id="experience" value={values.experience} onChange={set("experience")}>
          <option value="">Choose one</option>
          {experiences.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Portfolio link" htmlFor="portfolioUrl" optional className="md:col-span-2" error={show("portfolioUrl")} hint="Dribbble, Behance, GitHub or your own site.">
        <Input id="portfolioUrl" type="url" value={values.portfolioUrl} onChange={set("portfolioUrl")} onBlur={() => setTouched({ ...touched, portfolioUrl: true })} placeholder="https://" />
      </Field>
      {error && <p className="text-sm text-danger md:col-span-2" role="alert">{error}</p>}
      <div className="md:col-span-2">
        <Button type="submit" size="lg" disabled={saving}>{saving ? "Submitting…" : previous ? "Submit again" : "Submit application"}</Button>
      </div>
    </form>
  );
};

// Shows the current application status, or the form when the user can apply
const SellerApplication = () => {
  const { data, loading, error, reload } = useApi("/seller-applications/me");
  const [reapply, setReapply] = useState(false);

  if (loading && !data) return <div className="space-y-4">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-11 w-full bg-paper-3" />)}</div>;
  if (error) return <EmptyState title="Could not load your application" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />;

  const application = data?.application;
  if (data?.role === "seller") {
    return (
      <EmptyState icon={CheckCircle2} title="You are a seller" text="Your application was approved. Add your first product from the seller dashboard." action={<Button render={<Link href="/dashboard/seller/products/add" />}>Add a product</Button>} />
    );
  }
  if (data?.role === "admin") return <EmptyState title="Admins cannot apply" text="Admin accounts manage sellers instead." />;

  if (application?.status === "pending") {
    return (
      <div className="ticks flex flex-col gap-3 bg-paper-2/60 p-6">
        <p className="flex items-center gap-2 text-xl"><Clock3 className="size-5 text-warn" /> Application pending</p>
        <p className="text-ink-2">We received your application for <span className="text-ink">{application.storeName}</span> on {formatDate(application.submittedAt)}. An admin will review it soon. Once it is approved, your account becomes a seller account.</p>
      </div>
    );
  }

  if (application?.status === "rejected" && !reapply) {
    return (
      <div className="ticks flex flex-col items-start gap-3 bg-paper-2/60 p-6">
        <p className="flex items-center gap-2 text-xl"><XCircle className="size-5 text-danger" /> Application not approved</p>
        {application.reason && <p className="text-ink-2">Reason: <span className="text-ink">{application.reason}</span></p>}
        <p className="text-sm text-steel">Reviewed {formatDate(application.reviewedAt)}. You can update your details and apply again.</p>
        <Button onClick={() => setReapply(true)}>Apply again</Button>
      </div>
    );
  }

  return <ApplicationForm previous={application} onSubmitted={() => { setReapply(false); reload(); }} />;
};

export default SellerApplication;
