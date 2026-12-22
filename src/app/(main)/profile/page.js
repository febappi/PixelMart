import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

// /profile opens the profile page inside the user's own dashboard
export default async function ProfileRedirect() {
  const user = await requireUser("/profile");
  redirect(`/dashboard/${user.role}/profile`);
}
