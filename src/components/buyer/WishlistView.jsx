"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductCard from "@/components/products/ProductCard";
import ProductGridSkeleton from "@/components/products/ProductGridSkeleton";
import EmptyState from "@/components/shared/EmptyState";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";

// Saved products, stored as a list of ids inside the user document
const WishlistView = () => {
  const { data, loading, error, reload } = useApi("/users/me/wishlist");
  const [removing, setRemoving] = useState("");

  const remove = async (id) => {
    setRemoving(id);
    try {
      const result = await apiFetch(`/users/me/wishlist/${id}`, { method: "DELETE", auth: true });
      toast.success(result.message);
      reload();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setRemoving("");
    }
  };

  return (
    <>
      <PageHeader title="Wishlist" description="Products you saved for later. Only approved products are shown." />
      {loading && !data ? (
        <ProductGridSkeleton count={3} className="sm:grid-cols-2 2xl:grid-cols-3" />
      ) : error ? (
        <EmptyState title="Wishlist could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : !data?.length ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" text="Tap Wishlist on any product page to save it here." action={<Button render={<Link href="/products" />}>Explore products</Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
          {data.map((product) => (
            <div key={product._id} className="flex flex-col gap-2">
              <ProductCard product={product} />
              <Button variant="ghost" size="sm" className="self-start text-danger" onClick={() => remove(product._id)} disabled={removing === product._id}>
                <Trash2 data-icon="inline-start" /> Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default WishlistView;
