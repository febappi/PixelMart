import UsersView from "@/components/admin/UsersView";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const user = await getSessionUser();
  return <UsersView currentUserId={user?.id} />;
}
