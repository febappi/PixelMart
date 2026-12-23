"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FileUp, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Panel from "@/components/dashboard/Panel";
import Field from "@/components/shared/Field";
import ImageInput from "@/components/shared/ImageInput";
import NativeSelect from "@/components/shared/NativeSelect";
import { apiFetch } from "@/lib/api";
import { FILE_EXTENSIONS, FILE_TYPES, MAX_PRODUCT_FILE_MB } from "@/lib/constants";
import { formatFileSize, formatMoneyExact } from "@/lib/format";
import { uploadProductFile } from "@/lib/upload";

const extensionType = (name = "") => {
  const ext = name.split(".").pop().toUpperCase();
  return ext === "OTF" ? "TTF" : FILE_TYPES.includes(ext) ? ext : "";
};

const emptyProduct = {
  name: "",
  category: "",
  shortDescription: "",
  description: "",
  thumbnail: "",
  previewImages: [""],
  price: "",
  discountPrice: "",
  tags: [],
  fileType: "",
  fileKey: "",
  updateNote: "",
};

// Add or edit a product. The product file is uploaded privately to the Express server (GridFS);
// only its storage key is saved on the product. New and materially changed products wait for an admin.
const ProductForm = ({ categories = [], product }) => {
  const router = useRouter();
  const editing = Boolean(product);
  const fileRef = useRef(null);
  const [values, setValues] = useState(() =>
    product
      ? {
          ...emptyProduct,
          ...product,
          previewImages: product.previewImages?.length ? product.previewImages : [""],
          discountPrice: product.discountPrice ?? "",
          updateNote: "",
          fileKey: "",
        }
      : emptyProduct,
  );
  const [file, setFile] = useState(product ? { name: product.fileName, size: product.fileSize, existing: true } : null);
  const [uploading, setUploading] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const previews = values.previewImages.filter(Boolean);
  const price = Number(values.price);
  const discount = values.discountPrice === "" ? null : Number(values.discountPrice);

  const errors = {
    name: values.name.trim().length < 3 ? "Product name must be 3 to 100 characters." : "",
    category: !values.category ? "Choose a category." : "",
    shortDescription: values.shortDescription.trim().length < 10 ? "Short description must be 10 to 160 characters." : "",
    description: values.description.trim().length < 30 ? `Full description needs at least 30 characters (${values.description.trim().length}/30).` : "",
    thumbnail: !values.thumbnail ? "Add a thumbnail image." : "",
    previewImages: previews.length < 1 ? "Add at least one preview image." : "",
    price: !(price >= 1 && price <= 1000) ? "Price must be between $1 and $1000." : "",
    discountPrice: discount !== null && !(discount > 0 && discount < price) ? "Discount price must be above $0 and lower than the price." : "",
    tags: values.tags.length < 1 ? "Add at least one tag." : "",
    file: !file ? "Upload the product file." : "",
  };

  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  const show = (key) => (touched[key] || touched.all ? errors[key] : "");

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/^#/, "");
    if (!tag) return;
    if (tag.length > 24) return toast.error("Each tag can be at most 24 characters.");
    if (values.tags.length >= 10) return toast.error("You can add up to 10 tags.");
    if (!values.tags.includes(tag)) setValues({ ...values, tags: [...values.tags, tag] });
    setTagInput("");
  };

  const setPreview = (index, url) => {
    const next = [...values.previewImages];
    next[index] = url;
    setValues({ ...values, previewImages: next });
  };

  const pickFile = async (event) => {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    const type = extensionType(picked.name);
    if (!type) return toast.error("This file type is not allowed. Use ZIP, PDF, EPUB, FIG, PSD, AI, SKETCH, PPTX, KEY, SVG, PNG, TTF or OTF.");
    if (picked.size > MAX_PRODUCT_FILE_MB * 1024 * 1024) return toast.error(`Product files can be at most ${MAX_PRODUCT_FILE_MB} MB.`);
    setUploading(true);
    try {
      const uploaded = await uploadProductFile(picked);
      setValues((current) => ({ ...current, fileKey: uploaded.fileKey, fileType: uploaded.fileType }));
      setFile({ name: uploaded.fileName, size: uploaded.fileSize });
      toast.success("File uploaded privately.");
    } catch (uploadError) {
      toast.error(uploadError.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setTouched({ all: true });
    if (Object.values(errors).some(Boolean)) {
      setError("Please fix the highlighted fields.");
      return;
    }
    setError("");
    setSaving(true);
    const body = {
      name: values.name,
      category: values.category,
      shortDescription: values.shortDescription,
      description: values.description,
      thumbnail: values.thumbnail,
      previewImages: previews,
      price,
      discountPrice: discount,
      tags: values.tags,
      fileType: values.fileType || product?.fileType,
    };
    if (values.fileKey) body.fileKey = values.fileKey;
    if (editing && values.updateNote.trim()) body.updateNote = values.updateNote.trim();
    try {
      const data = editing
        ? await apiFetch(`/products/${product._id}`, { method: "PATCH", auth: true, body })
        : await apiFetch("/products", { method: "POST", auth: true, body: { ...body, fileKey: values.fileKey } });
      toast.success(data.message);
      router.push("/dashboard/seller/products");
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  };

  const size = file ? formatFileSize(file.size) : null;

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Panel title="Product details">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Product name" htmlFor="name" error={show("name")} className="md:col-span-2">
              <Input id="name" maxLength={100} value={values.name} onChange={set("name")} onBlur={() => setTouched({ ...touched, name: true })} placeholder="Orbit: SaaS dashboard UI kit" />
            </Field>
            <Field label="Category" htmlFor="category" error={show("category")}>
              <NativeSelect id="category" value={values.category} onChange={set("category")}>
                <option value="">Choose a category</option>
                {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
              </NativeSelect>
            </Field>
            <Field label="Short description" htmlFor="shortDescription" error={show("shortDescription")} hint="One line, shown on product cards.">
              <Input id="shortDescription" maxLength={160} value={values.shortDescription} onChange={set("shortDescription")} onBlur={() => setTouched({ ...touched, shortDescription: true })} />
            </Field>
            <Field label="Full description" htmlFor="description" error={show("description")} className="md:col-span-2">
              <Textarea id="description" rows={8} maxLength={5000} value={values.description} onChange={set("description")} onBlur={() => setTouched({ ...touched, description: true })} placeholder="What is included, which software it works with, how to use it, and the licence." />
              <p className="num text-right text-xs text-steel">{values.description.length}/5000</p>
            </Field>
            <Field label="Tags" htmlFor="tag-input" error={show("tags")} hint="Up to 10. Press Enter to add." className="md:col-span-2">
              <div className="flex gap-2">
                <Input id="tag-input" value={tagInput} onChange={(event) => setTagInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTag(); } }} placeholder="figma, dashboard, dark" />
                <Button type="button" variant="outline" onClick={addTag}><Plus data-icon="inline-start" /> Add</Button>
              </div>
              {values.tags.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {values.tags.map((tag) => (
                    <li key={tag} className="inline-flex items-center gap-1 rounded-full border border-rule-2 py-1 pr-1 pl-3 text-sm text-ink-2">
                      #{tag}
                      <button type="button" onClick={() => setValues({ ...values, tags: values.tags.filter((item) => item !== tag) })} className="rounded-full p-1 hover:text-ink" aria-label={`Remove tag ${tag}`}>
                        <X className="size-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Field>
          </div>
        </Panel>

        <Panel title="Images" description="A thumbnail for cards and 1 to 6 preview images for the product page.">
          <div className="space-y-6">
            <Field label="Thumbnail" htmlFor="thumbnail" error={show("thumbnail")}>
              <ImageInput id="thumbnail" previewClass="h-16 w-24" value={values.thumbnail} onChange={(url) => setValues({ ...values, thumbnail: url })} />
            </Field>
            <Field label="Preview images" error={show("previewImages")}>
              <div className="space-y-3">
                {values.previewImages.map((url, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="flex-1"><ImageInput id={`preview-${index}`} previewClass="h-16 w-24" value={url} onChange={(value) => setPreview(index, value)} /></div>
                    {values.previewImages.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" aria-label={`Remove preview ${index + 1}`} onClick={() => setValues({ ...values, previewImages: values.previewImages.filter((_, item) => item !== index) })}>
                        <X />
                      </Button>
                    )}
                  </div>
                ))}
                {values.previewImages.length < 6 && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setValues({ ...values, previewImages: [...values.previewImages, ""] })}>
                    <Plus data-icon="inline-start" /> Add another preview
                  </Button>
                )}
              </div>
            </Field>
          </div>
        </Panel>
      </div>

      <div className="space-y-6">
        <Panel title="Pricing">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <Field label="Price (USD)" htmlFor="price" error={show("price")}>
              <Input id="price" type="number" min="1" max="1000" step="0.01" inputMode="decimal" value={values.price} onChange={set("price")} onBlur={() => setTouched({ ...touched, price: true })} />
            </Field>
            <Field label="Discount price" htmlFor="discountPrice" optional error={show("discountPrice")}>
              <Input id="discountPrice" type="number" min="0" step="0.01" inputMode="decimal" value={values.discountPrice} onChange={set("discountPrice")} onBlur={() => setTouched({ ...touched, discountPrice: true })} />
            </Field>
          </div>
          {price >= 1 && (
            <dl className="mt-5 space-y-1.5 border-t border-rule pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-2">Buyer pays</dt><dd className="num">{formatMoneyExact(discount && discount < price ? discount : price)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-2">Platform commission (10%)</dt><dd className="num text-steel">−{formatMoneyExact((discount && discount < price ? discount : price) * 0.1)}</dd></div>
              <div className="flex justify-between"><dt>You earn per sale</dt><dd className="num text-lime">{formatMoneyExact((discount && discount < price ? discount : price) * 0.9)}</dd></div>
            </dl>
          )}
        </Panel>

        <Panel title="Product file" description={`Stored privately. Max ${MAX_PRODUCT_FILE_MB} MB.`}>
          <input ref={fileRef} type="file" accept={FILE_EXTENSIONS} className="hidden" onChange={pickFile} />
          {file ? (
            <div className="flex items-center gap-3 rounded-[4px] border border-rule p-3">
              <FileUp className="size-5 shrink-0 text-lime" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-ink">{file.name}</p>
                <p className="num text-sm text-steel">{size.value}{size.unit} · {values.fileType || product?.fileType}{file.existing && " · current file"}</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? "Uploading…" : "Replace"}</Button>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex w-full flex-col items-center gap-2 rounded-[4px] border border-dashed border-rule-2 px-4 py-8 text-center transition-colors hover:border-lime">
              <FileUp className="size-6 text-steel" />
              <span className="text-ink">{uploading ? "Uploading…" : "Choose the file to sell"}</span>
              <span className="text-sm text-steel">ZIP, PDF, EPUB, FIG, PSD, AI, SKETCH, PPTX, KEY, SVG, PNG, TTF, OTF</span>
            </button>
          )}
          {show("file") && <p className="mt-2 text-sm text-danger">{errors.file}</p>}
          {editing && (
            <Field label="Update note for buyers" htmlFor="updateNote" optional className="mt-5" hint="Tell past buyers what changed. They will see it in My Purchases.">
              <Textarea id="updateNote" rows={2} maxLength={200} value={values.updateNote} onChange={set("updateNote")} placeholder="Added 12 new screens and dark mode." />
            </Field>
          )}
        </Panel>

        <div className="rounded-[4px] border border-rule p-5">
          <p className="text-sm text-ink-2">
            {editing
              ? "Changing the name, category, descriptions, images, price or file sends the product back to an admin for review. Past buyers keep the current file until the new one is approved."
              : "New products are saved as pending. They appear in the marketplace after an admin approves them."}
          </p>
          {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}
          <Button type="submit" size="lg" className="mt-4 w-full" disabled={saving || uploading}>
            {saving ? "Saving…" : editing ? "Save changes" : "Submit for review"}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default ProductForm;
