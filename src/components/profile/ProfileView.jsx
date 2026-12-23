"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/components/dashboard/Panel";
import EmptyState from "@/components/shared/EmptyState";
import Field from "@/components/shared/Field";
import ImageInput from "@/components/shared/ImageInput";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { roleLabels } from "@/lib/roles";
import PublicProfilePanel from "./PublicProfilePanel";
import VerificationPanel from "./VerificationPanel";

const ProfileForm = ({ profile, onSaved }) => {
  const router = useRouter();
  const isSeller = profile.role === "seller";
  const [values, setValues] = useState({
    name: profile.name || "",
    image: profile.image || "",
    phone: profile.phone || "",
    bio: profile.bio || "",
    storeName: profile.storeName || "",
    website: profile.website || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (values.name.trim().length < 2) return setError("Name must be at least 2 characters.");
    if (isSeller && values.storeName.trim().length < 2) return setError("Store name must be at least 2 characters.");
    setError("");
    setSaving(true);
    try {
      const body = { name: values.name, image: values.image, phone: values.phone, bio: values.bio };
      if (isSeller) Object.assign(body, { storeName: values.storeName, website: values.website });
      const data = await apiFetch("/users/me", { method: "PATCH", auth: true, body });
      toast.success(data.message);
      onSaved();
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-5 md:grid-cols-2" noValidate>
      <Field label="Profile photo" htmlFor="profile-image" className="md:col-span-2">
        <ImageInput id="profile-image" round previewClass="size-20" value={values.image} onChange={(image) => setValues({ ...values, image })} />
      </Field>
      <Field label="Full name" htmlFor="profile-name">
        <Input id="profile-name" value={values.name} onChange={set("name")} maxLength={60} />
      </Field>
      <Field label="Email" htmlFor="profile-email" hint="Your email cannot be changed.">
        <Input id="profile-email" value={profile.email} disabled readOnly />
      </Field>
      <Field label="Phone" htmlFor="profile-phone" optional>
        <Input id="profile-phone" type="tel" value={values.phone} onChange={set("phone")} placeholder="+880 1700 000000" />
      </Field>
      {isSeller && (
        <>
          <Field label="Store name" htmlFor="profile-store" hint="Shown on your products and public profile.">
            <Input id="profile-store" value={values.storeName} onChange={set("storeName")} maxLength={60} />
          </Field>
          <Field label="Website" htmlFor="profile-website" optional>
            <Input id="profile-website" type="url" value={values.website} onChange={set("website")} placeholder="https://" />
          </Field>
        </>
      )}
      <Field label="Bio" htmlFor="profile-bio" optional className="md:col-span-2">
        <Textarea id="profile-bio" rows={4} maxLength={300} value={values.bio} onChange={set("bio")} placeholder="A sentence or two about you" />
        <p className="num text-right text-xs text-steel">{values.bio.length}/300</p>
      </Field>
      {error && <p className="text-sm text-danger md:col-span-2" role="alert">{error}</p>}
      <div className="md:col-span-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </div>
    </form>
  );
};

// Profile: editable name, photo, phone and bio; role and account status are shown but cannot be changed
const ProfileView = () => {
  const { data, loading, error, reload } = useApi("/users/me");

  if (error) return <EmptyState title="Profile could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />;

  return (
    <>
      <PageHeader
        title="Profile"
        description="Update how you appear on PixelMart."
        action={data?.role === "seller" && <Button variant="outline" render={<Link href={`/sellers/${data._id}`} />}>View public profile <ExternalLink data-icon="inline-end" /></Button>}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel title="Your details">
          {loading && !data ? (
            <div className="space-y-4">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-11 w-full bg-paper-3" />)}</div>
          ) : (
            data && <ProfileForm key={data.updatedAt || data._id} profile={data} onSaved={reload} />
          )}
        </Panel>
        <Panel title="Account">
          {data ? (
            <dl className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-2">Role</dt>
                <dd><StatusBadge status={data.role} /></dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-2">Status</dt>
                <dd><StatusBadge status={data.isBlocked ? "blocked" : "active"} /></dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-2">Member since</dt>
                <dd className="num text-ink">{formatDate(data.createdAt)}</dd>
              </div>
              <p className="border-t border-rule pt-4 text-sm text-steel">
                Your role is {roleLabels[data.role]?.toLowerCase()}. Roles and account status can only be changed by an admin.
              </p>
            </dl>
          ) : (
            <Skeleton className="h-32 w-full bg-paper-3" />
          )}
        </Panel>
      </div>
      {data?.role === "seller" && <VerificationPanel />}
      {data?.role === "seller" && <PublicProfilePanel key={data.updatedAt || data._id} sellerId={data._id} />}
    </>
  );
};

export default ProfileView;
