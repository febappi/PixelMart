"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

// Asks for a written reason (at least 5 characters) before rejecting or removing something
const ReasonDialog = ({ open, onOpenChange, title, description, confirmLabel = "Confirm", onConfirm, busy }) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (reason.trim().length < 5) return setError("Write a reason of at least 5 characters.");
    setError("");
    await onConfirm(reason.trim());
    setReason("");
  };

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) { setReason(""); setError(""); } onOpenChange(value); }}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          <div>
            <label htmlFor="reason" className="text-[0.92rem] text-ink">Reason</label>
            <Textarea id="reason" rows={3} maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} className="mt-2" placeholder="This is shown to the person affected." />
            {error && <p className="mt-1 text-sm text-danger">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" variant="destructive" disabled={busy}>{busy ? "Working…" : confirmLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReasonDialog;
