"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Archive, Check, Download, Eye, FileBox, MoreHorizontal, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ConfirmDialog from "@/components/reviews/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import Price from "@/components/shared/Price";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { downloadProduct } from "@/lib/download";
import { formatDate } from "@/lib/format";
import { toQuery } from "@/lib/query";
import ReasonDialog from "./ReasonDialog";

// Manage Products: approve, reject with a reason, archive or delete any listing
const AdminProductsView = () => {
  const params = useSearchParams();
  const [query, setQuery] = useState({ q: "", status: params.get("status") || "", page: 1 });
  const { data, loading, error, reload } = useApi(`/products/admin/all${toQuery({ ...query, limit: 10 })}`);
  const [rejecting, setRejecting] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const setStatus = async (product, status, reason) => {
    setBusy(true);
    try {
      const result = await apiFetch(`/products/${product._id}/status`, { method: "PATCH", auth: true, body: { status, reason, version: product.updatedAt } });
      toast.success(result.message);
      setRejecting(null);
      reload();
    } catch (requestError) {
      toast.error(requestError.message);
      // The seller changed it meanwhile, so show the new version
      if (requestError.status === 409) {
        setRejecting(null);
        reload();
      }
    } finally {
      setBusy(false);
    }
  };

  const inspect = async (product) => {
    try {
      await downloadProduct(product._id);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const result = await apiFetch(`/products/${deleting._id}`, { method: "DELETE", auth: true });
      toast.success(result.message);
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
      key: "product",
      label: "Product",
      mobileFull: true,
      render: (product) => (
        <div className="flex min-w-[240px] items-center gap-3">
          <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
            <Image src={product.thumbnail} alt="" fill sizes="56px" className="object-cover" />
          </span>
          <div className="min-w-0">
            <Link href={`/products/${product._id}`} className="block truncate text-ink hover:text-lime">{product.name}</Link>
            <p className="text-sm text-steel">{product.categoryName} · {product.fileType} · by {product.sellerName}</p>
          </div>
        </div>
      ),
    },
    { key: "price", label: "Price", render: (product) => <Price price={product.price} discountPrice={product.discountPrice} size="text-base" /> },
    { key: "date", label: "Submitted", render: (product) => <span className="num text-ink-2">{formatDate(product.createdAt)}</span> },
    {
      key: "status",
      label: "Status",
      render: (product) => (
        <div className="max-w-[200px]">
          <StatusBadge status={product.status} />
          {product.status === "pending" && product.releasedFileKey && <p className="mt-1 text-xs text-steel">Update to a product with buyers or past approval</p>}
          {product.status === "approved" && product.isHidden && <p className="mt-1 text-xs text-warn">Hidden: seller is not active</p>}
          {product.rejectionReason && <p className="mt-1 text-xs text-danger">{product.rejectionReason}</p>}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (product) => (
        <div className="flex items-center justify-end gap-1.5">
          {product.status === "pending" && (
            <>
              <Button size="sm" onClick={() => setStatus(product, "approved")} disabled={busy}><Check data-icon="inline-start" /> Approve</Button>
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRejecting(product)}><X data-icon="inline-start" /> Reject</Button>
            </>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`More actions for ${product.name}`} />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem render={<Link href={`/products/${product._id}`} />}><Eye /> View</DropdownMenuItem>
              <DropdownMenuItem onClick={() => inspect(product)}><Download /> Inspect file</DropdownMenuItem>
              {product.status !== "approved" && <DropdownMenuItem onClick={() => setStatus(product, "approved")}><Check /> Approve</DropdownMenuItem>}
              {product.status !== "rejected" && <DropdownMenuItem onClick={() => setRejecting(product)}><X /> Reject</DropdownMenuItem>}
              {product.status !== "archived" && <DropdownMenuItem onClick={() => setStatus(product, "archived")}><Archive /> Archive</DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setDeleting(product)}><Trash2 /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Products" description="Every listing on the platform. Only approved products appear in the marketplace." />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search by product, seller or tag"
        filters={[{ label: "Status", value: query.status, onChange: (status) => setQuery({ ...query, status, page: 1 }), options: [{ value: "", label: "All statuses" }, { value: "pending", label: "Pending" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }, { value: "archived", label: "Archived" }] }]}
      />
      {error ? (
        <EmptyState title="Products could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.products} loading={loading && !data} empty={<EmptyState icon={FileBox} title="No products found" text="Try another search or status." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="products" />}
        </div>
      )}
      <ReasonDialog open={Boolean(rejecting)} onOpenChange={(value) => !value && setRejecting(null)} title={`Reject ${rejecting?.name}?`} description="The seller sees this reason and can fix the product and resubmit it." confirmLabel="Reject product" onConfirm={(reason) => setStatus(rejecting, "rejected", reason)} busy={busy} />
      <ConfirmDialog open={Boolean(deleting)} onOpenChange={(value) => !value && setDeleting(null)} title={`Delete ${deleting?.name}?`} description={deleting?.totalSales > 0 ? "This product has buyers, so it cannot be deleted. Archive it instead." : "The product and its file are removed permanently. This cannot be undone."} confirmLabel="Delete product" onConfirm={remove} busy={busy} />
    </>
  );
};

export default AdminProductsView;
