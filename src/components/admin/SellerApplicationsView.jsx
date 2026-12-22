"use client";

import { useState } from "react";
import { Check, ExternalLink, Store, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ConfirmDialog from "@/components/reviews/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { toQuery } from "@/lib/query";
import ReasonDialog from "./ReasonDialog";

const experienceLabels = { new: "New to selling", some: "Some experience", experienced: "Sells elsewhere" };

// Seller applications: approving one turns the buyer into a seller
const SellerApplicationsView = () => {
  const [query, setQuery] = useState({ q: "", status: "pending", page: 1 });
  const { data, loading, error, reload } = useApi(`/seller-applications${toQuery({ ...query, limit: 10 })}`);
  const [approving, setApproving] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [busy, setBusy] = useState(false);

  const act = async (user, action, reason) => {
    setBusy(true);
    try {
      const result = await apiFetch(`/seller-applications/${user._id}`, { method: "PATCH", auth: true, body: { action, reason } });
      toast.success(result.message);
      setApproving(null);
      setRejecting(null);
      reload();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: "store",
      label: "Applicant",
      mobileFull: true,
      render: (user) => (
        <div className="max-w-sm">
          <p className="text-ink">{user.sellerApplication.storeName}</p>
          <p className="text-sm text-steel">{user.name} · {user.email}</p>
          <p className="mt-1 line-clamp-2 text-sm text-ink-2">{user.sellerApplication.storeDescription}</p>
        </div>
      ),
    },
    {
      key: "details",
      label: "Details",
      render: (user) => (
        <div className="text-sm text-ink-2">
          <p>{user.sellerApplication.specialty}</p>
          <p className="text-steel">{experienceLabels[user.sellerApplication.experience]} · {user.sellerApplication.phone}</p>
          {user.sellerApplication.portfolioUrl && (
            <a href={user.sellerApplication.portfolioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-lime hover:underline">
              Portfolio <ExternalLink className="size-3" />
            </a>
          )}
        </div>
      ),
    },
    { key: "date", label: "Submitted", render: (user) => <span className="num text-ink-2">{formatDate(user.sellerApplication.submittedAt)}</span> },
    {
      key: "status",
      label: "Status",
      render: (user) => (
        <div className="max-w-[200px]">
          <StatusBadge status={user.sellerApplication.status} />
          {user.sellerApplication.reason && <p className="mt-1 text-xs text-danger">{user.sellerApplication.reason}</p>}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Decision",
      align: "right",
      render: (user) =>
        user.sellerApplication.status === "pending" ? (
          <div className="flex justify-end gap-2">
            <Button size="sm" onClick={() => setApproving(user)}><Check data-icon="inline-start" /> Approve</Button>
            <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRejecting(user)}><X data-icon="inline-start" /> Reject</Button>
          </div>
        ) : (
          <span className="num text-sm text-steel">{formatDate(user.sellerApplication.reviewedAt)}</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Seller applications" description="Review each application. Approving it changes the user's role to seller." />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search by name, email or store"
        filters={[{ label: "Status", value: query.status, onChange: (status) => setQuery({ ...query, status, page: 1 }), options: [{ value: "", label: "All applications" }, { value: "pending", label: "Pending" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }] }]}
      />
      {error ? (
        <EmptyState title="Applications could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.applications} loading={loading && !data} empty={<EmptyState icon={Store} title={query.status === "pending" ? "No pending applications" : "No applications found"} text="New applications appear here." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="applications" />}
        </div>
      )}
      <ConfirmDialog open={Boolean(approving)} onOpenChange={(value) => !value && setApproving(null)} title={`Approve ${approving?.sellerApplication.storeName}?`} description={`${approving?.name} becomes a seller and can list products right away.`} confirmLabel="Approve seller" onConfirm={() => act(approving, "approve")} busy={busy} destructive={false} />
      <ReasonDialog open={Boolean(rejecting)} onOpenChange={(value) => !value && setRejecting(null)} title={`Reject ${rejecting?.sellerApplication.storeName}?`} description="The applicant sees this reason and can apply again." confirmLabel="Reject application" onConfirm={(reason) => act(rejecting, "reject", reason)} busy={busy} />
    </>
  );
};

export default SellerApplicationsView;
