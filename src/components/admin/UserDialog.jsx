"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { formatDate, formatDateTime, initialsOf } from "@/lib/format";
import { roleLabels } from "@/lib/roles";

const Row = ({ label, children }) => (
  <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5">
    <dt className="text-steel">{label}</dt>
    <dd className="min-w-0 break-words text-right text-ink">{children || <span className="text-steel">Not added</span>}</dd>
  </div>
);

const Details = ({ user }) => {
  // The list row shows at once; the product count arrives from the details endpoint
  const { data, error } = useApi(`/users/${user._id}`);
  const application = user.sellerApplication;

  return (
    <>
      <DialogHeader>
        <div className="flex items-center gap-4">
          <Avatar className="size-14 border border-rule-2">
            <AvatarImage src={user.image || undefined} alt="" />
            <AvatarFallback className="bg-paper-3">{initialsOf(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 text-left">
            <DialogTitle className="truncate">{user.name}</DialogTitle>
            <DialogDescription className="truncate">{user.email}</DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <dl className="divide-y divide-rule border-y border-rule text-[0.95rem]">
        <Row label="Role">{roleLabels[user.role]}</Row>
        <Row label="Account status"><StatusBadge status={user.isBlocked ? "blocked" : "active"} /></Row>
        <Row label="Registered">{formatDateTime(user.createdAt)}</Row>
        <Row label="Phone">{user.phone}</Row>
        <Row label="Bio">{user.bio}</Row>
        {user.role === "seller" && (
          <>
            <Row label="Store name">{user.storeName}</Row>
            <Row label="Products listed">{error ? "Could not be loaded" : data ? <span className="num">{data.productCount}</span> : "Loading"}</Row>
            <Row label="Public profile"><Link href={`/sellers/${user._id}`} className="text-lime hover:underline">Open profile</Link></Row>
          </>
        )}
        {application && (
          <Row label="Seller application">
            <span className="inline-flex flex-wrap items-center justify-end gap-2">
              {application.storeName} <StatusBadge status={application.status} />
              {application.submittedAt && <span className="text-sm text-steel">{formatDate(application.submittedAt)}</span>}
            </span>
          </Row>
        )}
      </dl>
    </>
  );
};

// Read-only account details for admins
const UserDialog = ({ user, onClose }) => (
  <Dialog open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">{user && <Details user={user} />}</DialogContent>
  </Dialog>
);

export default UserDialog;
