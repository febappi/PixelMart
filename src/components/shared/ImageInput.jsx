"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImageUp, Link2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

// One image: paste a link or upload a file (sent to ImgBB through our API route)
const ImageInput = ({ id, value, onChange, invalid, round = false, previewClass = "size-16" }) => {
  const fileRef = useRef(null);
  const [mode, setMode] = useState("upload");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Choose an image file.");
    if (file.size > 5 * 1024 * 1024) return setError("Images can be at most 5 MB.");
    setError("");
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (uploadError) {
      setError(uploadError.message);
      setMode("link");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <span className={cn("relative shrink-0 overflow-hidden border border-rule-2 bg-paper-3", round ? "rounded-full" : "rounded-[3px]", previewClass)}>
          {value && /^https?:\/\//.test(value) ? <Image src={value} alt="" fill sizes="96px" className="object-cover" /> : <ImageUp className="absolute inset-0 m-auto size-5 text-steel" />}
        </span>
        {mode === "upload" ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
              <ImageUp data-icon="inline-start" /> {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setMode("link")}>
              <Link2 data-icon="inline-start" /> Paste a link
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="icon" onClick={() => onChange("")} aria-label="Remove image">
                <X />
              </Button>
            )}
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 gap-2">
            <Input id={id} type="url" placeholder="https://…" value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={invalid} />
            <Button type="button" variant="ghost" onClick={() => setMode("upload")}>Upload</Button>
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={pick} />
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
};

export default ImageInput;
