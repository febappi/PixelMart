"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadProduct } from "@/lib/download";

const DownloadButton = ({ productId, onDone, size = "sm", variant = "outline", label = "Download" }) => {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await downloadProduct(productId);
      onDone?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button size={size} variant={variant} onClick={run} disabled={busy}>
      <Download data-icon="inline-start" /> {busy ? "Preparing…" : label}
    </Button>
  );
};

export default DownloadButton;
