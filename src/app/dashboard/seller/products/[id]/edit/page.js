import { notFound } from "next/navigation";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductForm from "@/components/seller/ProductForm";
import StatusBadge from "@/components/shared/StatusBadge";
import { publicFetch, serverFetch } from "@/lib/server-api";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const user = await requireRole("seller", `/dashboard/seller/products/${id}/edit`);
  const [product, categories] = await Promise.all([serverFetch(`/products/${id}`), publicFetch("/categories", { revalidate: 300 })]);
  if (!product || String(product.sellerId) !== user.id) notFound();

  return (
    <>
      <PageHeader
        title={`Edit ${product.name}`}
        description={product.rejectionReason ? `Rejected: ${product.rejectionReason}` : "Update your product details."}
        action={<StatusBadge status={product.status} />}
      />
      <ProductForm categories={categories || []} product={product} />
    </>
  );
}
