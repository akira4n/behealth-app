import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export async function RedirectIfAuthenticated() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }
  return null;
}
