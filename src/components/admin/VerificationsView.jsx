"use client";

import { useState } from "react";
import { BadgeCheck, Check, ExternalLink, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { toQuery } from "@/lib/query";
import ReasonDialog from "./ReasonDialog";

// Sellers asking for the verified badge. The badge can also be taken back later.
const VerificationsView = () => {
  const [query, setQuery] = useState({ q: "", status: "pending", page: 1 });
  const { data, loading, error, reload } = useApi(`/verifications${toQuery({ ...query, limit: 10 })}`);
  const [rejecting, setRejecting] = useState(null);
  const [busy, setBusy] = useState(false);
  const revoking = rejecting?.verification.status === "approved";

  const act = async (seller, action, reason) => {
    setBusy(true);
    try {
      const result = await apiFetch(`/verifications/${seller._id}`, { method: "PATCH", auth: true, body: { action, reason } });
      toast.success(result.message);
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
      key: "seller",
      label: "Seller",
      mobileFull: true,
      render: (seller) => (
        <div className="max-w-md whitespace-normal">
          <p className="text-ink">{seller.storeName || seller.name}</p>
          <p className="text-sm text-steel">{seller.verification.legalName} · {seller.verification.country} · {seller.email}</p>
          <p className="mt-1 text-sm text-ink-2">{seller.verification.statement}</p>
        </div>
      ),
    },
    {
      key: "proof",
      label: "Proof",
      render: (seller) => (
        <a href={seller.verification.proofUrl} target="_blank" rel="noreferrer nofollow" className="inline-flex max-w-[220px] items-center gap-1 text-lime hover:underline">
          <span className="truncate">{seller.verification.proofUrl.replace(/^https?:\/\/(www\.)?/, "")}</span> <ExternalLink className="size-3 shrink-0" />
        </a>
      ),
    },
    { key: "date", label: "Sent", render: (seller) => <span className="num text-ink-2">{formatDate(seller.verification.submittedAt)}</span> },
    {
      key: "status",
      label: "Status",
      render: (seller) => (
        <div className="max-w-[200px] whitespace-normal">
          <StatusBadge status={seller.verification.status} />
          {seller.verification.reason && <p className="mt-1 text-xs text-danger">{seller.verification.reason}</p>}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Decision",
      align: "right",
      render: (seller) => {
        if (seller.verification.status === "pending") {
          return (
            <div className="flex justify-end gap-2">
              <Button size="sm" onClick={() => act(seller, "approve")} disabled={busy}><Check data-icon="inline-start" /> Verify</Button>
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRejecting(seller)}><X data-icon="inline-start" /> Decline</Button>
            </div>
          );
        }
        if (seller.verification.status === "approved") return <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRejecting(seller)}>Take badge back</Button>;
        return <span className="num text-sm text-steel">{formatDate(seller.verification.reviewedAt)}</span>;
      },
    },
  ];

  return (
    <>
      <PageHeader title="Seller verification" description="Open the proof link and check that it belongs to the seller. Verified sellers get a badge on their profile and products." />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search by name, email or store"
        filters={[{ label: "Status", value: query.status, onChange: (status) => setQuery({ ...query, status, page: 1 }), options: [{ value: "", label: "All requests" }, { value: "pending", label: "Pending" }, { value: "approved", label: "Verified" }, { value: "rejected", label: "Declined" }] }]}
      />
      {error ? (
        <EmptyState title="Requests could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.verifications} loading={loading && !data} empty={<EmptyState icon={BadgeCheck} title={query.status === "pending" ? "No requests waiting" : "No requests found"} text="Sellers send these from their profile page." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="requests" />}
        </div>
      )}
      <ReasonDialog
        open={Boolean(rejecting)}
        onOpenChange={(value) => !value && setRejecting(null)}
        title={revoking ? "Take the badge back?" : "Decline this request?"}
        description="The seller sees this reason and can send a new request."
        confirmLabel={revoking ? "Take badge back" : "Decline request"}
        onConfirm={(reason) => act(rejecting, "reject", reason)}
        busy={busy}
      />
    </>
  );
};

export default VerificationsView;
