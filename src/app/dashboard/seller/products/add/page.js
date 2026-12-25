import PageHeader from "@/components/dashboard/PageHeader";
import ProductForm from "@/components/seller/ProductForm";
import { publicFetch } from "@/lib/server-api";

export const metadata = { title: "Add Product" };

export default async function AddProductPage() {
  const categories = await publicFetch("/categories", { revalidate: 300 });
  return (
    <>
      <PageHeader title="Add a product" description="Fill in the details, add images and upload the file. An admin reviews it before it goes live." />
      <ProductForm categories={categories || []} />
    </>
  );
}
