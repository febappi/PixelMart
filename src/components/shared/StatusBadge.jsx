import { cn } from "@/lib/utils";

const tones = {
  approved: "border-lime/40 text-lime",
  paid: "border-lime/40 text-lime",
  completed: "border-lime/40 text-lime",
  succeeded: "border-lime/40 text-lime",
  active: "border-lime/40 text-lime",
  seller: "border-lime/40 text-lime",
  pending: "border-warn/40 text-warn",
  rejected: "border-danger/40 text-danger",
  failed: "border-danger/40 text-danger",
  blocked: "border-danger/40 text-danger",
  removed: "border-danger/40 text-danger",
  cancelled: "border-rule-2 text-steel",
  expired: "border-rule-2 text-steel",
  off: "border-rule-2 text-steel",
  "used up": "border-rule-2 text-steel",
  archived: "border-rule-2 text-steel",
  buyer: "border-rule-2 text-ink-2",
  admin: "border-ink-2/40 text-ink",
};

const labels = { succeeded: "Succeeded" };

const StatusBadge = ({ status, className }) => (
  <span className={cn("inline-flex h-6 items-center rounded-full border px-2.5 text-xs whitespace-nowrap", tones[status] || "border-rule-2 text-ink-2", className)}>
    {labels[status] || (status ? status[0].toUpperCase() + status.slice(1) : "")}
  </span>
);

export default StatusBadge;
