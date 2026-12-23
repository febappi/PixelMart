"use client";

import { useState } from "react";
import { Ban, Eye, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ConfirmDialog from "@/components/reviews/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import NativeSelect from "@/components/shared/NativeSelect";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import UserDialog from "./UserDialog";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate, initialsOf } from "@/lib/format";
import { toQuery } from "@/lib/query";
import { roleLabels } from "@/lib/roles";

// Manage Users: view everyone, change roles, block or unblock. The server protects the last active admin.
const UsersView = ({ currentUserId }) => {
  const [query, setQuery] = useState({ q: "", role: "", status: "", page: 1 });
  const { data, loading, error, reload } = useApi(`/users${toQuery({ ...query, limit: 10 })}`);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState(null);

  const confirm = async () => {
    setBusy(true);
    try {
      const result = pending.type === "role"
        ? await apiFetch(`/users/${pending.user._id}/role`, { method: "PATCH", auth: true, body: { role: pending.role } })
        : await apiFetch(`/users/${pending.user._id}/block`, { method: "PATCH", auth: true, body: { isBlocked: !pending.user.isBlocked } });
      toast.success(result.message);
      setPending(null);
      reload();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: "user",
      label: "User",
      mobileFull: true,
      render: (user) => (
        <div className="flex min-w-[220px] items-center gap-3">
          <Avatar className="size-9">
            <AvatarImage src={user.image || undefined} alt="" />
            <AvatarFallback className="bg-paper-3 text-xs">{initialsOf(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-ink">{user.name}{String(user._id) === currentUserId && <span className="text-steel"> (you)</span>}</p>
            <p className="truncate text-sm text-steel">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (user) => (
        <NativeSelect
          className="w-32"
          aria-label={`Role of ${user.name}`}
          value={user.role}
          disabled={String(user._id) === currentUserId}
          onChange={(event) => setPending({ type: "role", user, role: event.target.value })}
        >
          {Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </NativeSelect>
      ),
    },
    { key: "status", label: "Status", render: (user) => <StatusBadge status={user.isBlocked ? "blocked" : "active"} /> },
    { key: "joined", label: "Joined", render: (user) => <span className="num text-ink-2">{formatDate(user.createdAt)}</span> },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (user) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => setViewing(user)}><Eye data-icon="inline-start" /> Details</Button>
          {String(user._id) !== currentUserId && (
            <Button size="sm" variant={user.isBlocked ? "outline" : "ghost"} className={user.isBlocked ? "" : "text-danger"} onClick={() => setPending({ type: "block", user })}>
              {user.isBlocked ? <ShieldCheck data-icon="inline-start" /> : <Ban data-icon="inline-start" />}
              {user.isBlocked ? "Unblock" : "Block"}
            </Button>
          )}
        </div>
      ),
    },
  ];

  const dialog = pending?.type === "role"
    ? { title: `Make ${pending.user.name} ${pending.role === "admin" ? "an" : "a"} ${pending.role}?`, description: pending.role === "admin" ? "Admins can manage every user, product, order and review." : `Their dashboard and permissions will change to ${pending.role} access right away.`, label: "Change role" }
    : pending
      ? { title: `${pending.user.isBlocked ? "Unblock" : "Block"} ${pending.user.name}?`, description: pending.user.isBlocked ? "They will be able to log in and use their dashboard again." : "They will be signed out everywhere and cannot log in, buy, sell or download until unblocked.", label: pending.user.isBlocked ? "Unblock" : "Block user" }
      : {};

  return (
    <>
      <PageHeader title="Users" description="Everyone with a PixelMart account. Role changes and blocks take effect immediately." />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search by name or email"
        filters={[
          { label: "Role", value: query.role, onChange: (role) => setQuery({ ...query, role, page: 1 }), options: [{ value: "", label: "All roles" }, ...Object.entries(roleLabels).map(([value, label]) => ({ value, label: `${label}s` }))] },
          { label: "Status", value: query.status, onChange: (status) => setQuery({ ...query, status, page: 1 }), options: [{ value: "", label: "Any status" }, { value: "active", label: "Active" }, { value: "blocked", label: "Blocked" }] },
        ]}
      />
      {error ? (
        <EmptyState title="Users could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.users} loading={loading && !data} empty={<EmptyState icon={Users} title="No users found" text="Try another search or filter." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="users" />}
        </div>
      )}
      <UserDialog user={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog open={Boolean(pending)} onOpenChange={(value) => !value && setPending(null)} title={dialog.title} description={dialog.description} confirmLabel={dialog.label} onConfirm={confirm} busy={busy} destructive={pending?.type === "block" && !pending.user.isBlocked} />
    </>
  );
};

export default UsersView;
