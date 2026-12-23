"use client";

import { useState } from "react";
import { Plus, TicketPercent, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import ConfirmDialog from "@/components/reviews/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import Field from "@/components/shared/Field";
import NativeSelect from "@/components/shared/NativeSelect";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoney, formatMoneyExact } from "@/lib/format";

const emptyCoupon = { code: "", type: "percent", value: "", minOrder: "", usageLimit: "", expiresOn: "" };

export const couponValue = (coupon) => (coupon.type === "percent" ? `${coupon.value}% off` : `${formatMoney(coupon.value)} off`);

const statusOf = (coupon) => {
  if (new Date(coupon.expiresAt) < new Date()) return "expired";
  if (!coupon.isActive) return "off";
  return coupon.usageLimit && coupon.used >= coupon.usageLimit ? "used up" : "active";
};

const localDay = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const CouponDialog = ({ open, onOpenChange, onCreated }) => {
  const [values, setValues] = useState(emptyCoupon);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (!/^[A-Za-z0-9-]{3,20}$/.test(values.code.trim())) return setError("Code must be 3 to 20 letters, numbers or dashes.");
    if (!(Number(values.value) > 0)) return setError("Enter how much the coupon takes off.");
    if (!values.expiresOn) return setError("Choose the last day the coupon works.");
    setError("");
    setSaving(true);
    try {
      const { expiresOn, ...body } = values;
      // The coupon works until the end of the chosen day
      const data = await apiFetch("/coupons", { method: "POST", auth: true, body: { ...body, expiresAt: new Date(`${expiresOn}T23:59:59`).toISOString() } });
      toast.success(data.message);
      setValues(emptyCoupon);
      onCreated();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={submit} className="space-y-5" noValidate>
          <DialogHeader>
            <DialogTitle>New coupon</DialogTitle>
            <DialogDescription>Buyers type the code at checkout. Each buyer can use it once.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Code" htmlFor="coupon-code" className="sm:col-span-2">
              <Input id="coupon-code" value={values.code} onChange={set("code")} maxLength={20} placeholder="WELCOME10" className="uppercase placeholder:normal-case" autoComplete="off" />
            </Field>
            <Field label="Type" htmlFor="coupon-type">
              <NativeSelect id="coupon-type" value={values.type} onChange={set("type")}>
                <option value="percent">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </NativeSelect>
            </Field>
            <Field label={values.type === "percent" ? "Percent off (1 to 90)" : "Dollars off"} htmlFor="coupon-value">
              <Input id="coupon-value" type="number" min="1" step={values.type === "percent" ? "1" : "0.01"} inputMode="decimal" value={values.value} onChange={set("value")} />
            </Field>
            <Field label="Minimum order" htmlFor="coupon-min" optional>
              <Input id="coupon-min" type="number" min="0" step="0.01" inputMode="decimal" value={values.minOrder} onChange={set("minOrder")} placeholder="$0" />
            </Field>
            <Field label="Usage limit" htmlFor="coupon-limit" optional>
              <Input id="coupon-limit" type="number" min="1" step="1" inputMode="numeric" value={values.usageLimit} onChange={set("usageLimit")} placeholder="No limit" />
            </Field>
            <Field label="Last day" htmlFor="coupon-expires" className="sm:col-span-2">
              <Input id="coupon-expires" type="date" min={localDay(new Date())} value={values.expiresOn} onChange={set("expiresOn")} />
            </Field>
          </div>
          {error && <p className="text-sm text-danger" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create coupon"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Coupons: the rules an admin sets, and what each code has really done, counted from paid orders
const CouponsView = () => {
  const { data, loading, error, reload } = useApi("/coupons");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (task) => {
    setBusy(true);
    try {
      toast.success((await task()).message);
      setDeleting(null);
      reload();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: "code",
      label: "Code",
      mobileFull: true,
      render: (coupon) => (
        <div>
          <p className="num text-ink">{coupon.code}</p>
          <p className="text-sm text-steel">
            {couponValue(coupon)}{coupon.minOrder > 0 && `, orders from ${formatMoney(coupon.minOrder)}`}
          </p>
        </div>
      ),
    },
    { key: "used", label: "Used", render: (coupon) => <span className="num text-ink-2">{coupon.used}{coupon.usageLimit ? ` of ${coupon.usageLimit}` : ""}</span> },
    { key: "discounted", label: "Given away", align: "right", render: (coupon) => <span className="num text-ink-2">{formatMoneyExact(coupon.discounted)}</span> },
    { key: "revenue", label: "Sales with it", align: "right", render: (coupon) => <span className="num">{formatMoneyExact(coupon.revenue)}</span> },
    { key: "expires", label: "Last day", render: (coupon) => <span className="num text-ink-2">{formatDate(coupon.expiresAt)}</span> },
    { key: "status", label: "Status", render: (coupon) => <StatusBadge status={statusOf(coupon)} /> },
    {
      key: "actions",
      label: "On",
      align: "right",
      render: (coupon) => (
        <div className="flex items-center justify-end gap-2">
          <Switch
            checked={coupon.isActive}
            disabled={busy}
            onCheckedChange={(isActive) => run(() => apiFetch(`/coupons/${coupon.code}`, { method: "PATCH", auth: true, body: { isActive } }))}
            aria-label={`${coupon.code} is ${coupon.isActive ? "on" : "off"}`}
          />
          <Button variant="ghost" size="icon" onClick={() => setDeleting(coupon)} aria-label={`Delete ${coupon.code}`}><Trash2 /></Button>
        </div>
      ),
    },
  ];

  const newButton = <Button onClick={() => setCreating(true)}><Plus data-icon="inline-start" /> New coupon</Button>;
  return (
    <>
      <PageHeader title="Coupons" description="Discount codes for checkout. The server checks every rule again before a buyer pays." action={newButton} />
      {error ? (
        <EmptyState title="Coupons could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <DataTable
          columns={columns}
          rows={data}
          rowKey={(coupon) => coupon.code}
          loading={loading && !data}
          empty={<EmptyState icon={TicketPercent} title="No coupons yet" text="Create a code to run your first promotion." action={newButton} />}
        />
      )}
      <CouponDialog open={creating} onOpenChange={setCreating} onCreated={() => { setCreating(false); reload(); }} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(value) => !value && setDeleting(null)}
        title={`Delete ${deleting?.code}?`}
        description={deleting?.used > 0 ? "Buyers have used this coupon, so it cannot be deleted. Turn it off instead." : "Nobody can use this code any more. This cannot be undone."}
        confirmLabel="Delete coupon"
        onConfirm={() => run(() => apiFetch(`/coupons/${deleting.code}`, { method: "DELETE", auth: true }))}
        busy={busy}
      />
    </>
  );
};

export default CouponsView;
