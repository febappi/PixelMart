"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Archive, ArchiveRestore, Eye, FileBox, MoreHorizontal, PackagePlus, Pencil, Trash2 } from "lucide-react";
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
import { Rating } from "@/components/shared/Stars";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { toQuery } from "@/lib/query";

const statusOptions = [
  { value: "", label: "All statuses" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

const MyProductsView = () => {
  const [query, setQuery] = useState({ q: "", status: "", page: 1 });
  const { data, loading, error, reload } = useApi(`/products/seller/mine${toQuery({ ...query, limit: 10 })}`);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const archive = async (product, archived) => {
    try {
      const result = await apiFetch(`/products/${product._id}/archive`, { method: "PATCH", auth: true, body: { archived } });
      toast.success(result.message);
      reload();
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
        <div className="flex min-w-[220px] items-center gap-3">
          <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
            <Image src={product.thumbnail} alt="" fill sizes="56px" className="object-cover" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-ink">{product.name}</p>
            <p className="text-sm text-steel">{product.categoryName} · {product.fileType}</p>
          </div>
        </div>
      ),
    },
    { key: "price", label: "Price", render: (product) => <Price price={product.price} discountPrice={product.discountPrice} size="text-base" /> },
    {
      key: "status",
      label: "Status",
      render: (product) => (
        <div className="max-w-[220px]">
          <StatusBadge status={product.status} />
          {product.status === "rejected" && product.rejectionReason && <p className="mt-1 text-xs text-danger">{product.rejectionReason}</p>}
        </div>
      ),
    },
    { key: "created", label: "Created", render: (product) => <span className="num text-ink-2">{formatDate(product.createdAt)}</span> },
    { key: "sales", label: "Sales", align: "right", render: (product) => <span className="num">{product.totalSales}</span> },
    { key: "rating", label: "Rating", render: (product) => <Rating value={product.avgRating} count={product.reviewCount} /> },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (product) => (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${product.name}`} />}>
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<Link href={`/products/${product._id}`} />}><Eye /> View</DropdownMenuItem>
            <DropdownMenuItem render={<Link href={`/dashboard/seller/products/${product._id}/edit`} />}><Pencil /> Edit</DropdownMenuItem>
            {product.status === "archived" ? (
              <DropdownMenuItem onClick={() => archive(product, false)}><ArchiveRestore /> Restore</DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => archive(product, true)}><Archive /> Archive</DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setDeleting(product)}><Trash2 /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="My products"
        description="Everything you have listed, with its review status. Archived products are hidden but stay downloadable for past buyers."
        action={<Button render={<Link href="/dashboard/seller/products/add" />}><PackagePlus data-icon="inline-start" /> Add product</Button>}
      />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search your products"
        filters={[{ label: "Status", value: query.status, options: statusOptions, onChange: (status) => setQuery({ ...query, status, page: 1 }) }]}
      />
      {error ? (
        <EmptyState title="Products could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable
            columns={columns}
            rows={data?.products}
            loading={loading && !data}
            empty={<EmptyState icon={FileBox} title={query.q || query.status ? "No products match" : "No products yet"} text={query.q || query.status ? "Try another search or status." : "Add your first product to start selling."} action={!query.q && !query.status && <Button render={<Link href="/dashboard/seller/products/add" />}>Add product</Button>} />}
          />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="products" />}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(value) => !value && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description={deleting?.totalSales > 0 ? "This product has buyers, so it cannot be deleted. Archive it instead to hide it from the marketplace." : "The product and its file will be removed permanently. This cannot be undone."}
        confirmLabel="Delete product"
        onConfirm={remove}
        busy={busy}
      />
    </>
  );
};

export default MyProductsView;
