import { redirect } from "next/navigation";
import { SignInScreen } from "@/components/access/SignInScreen";
import { readSession } from "@/lib/access/store";

export default async function AdminSignInPage() {
  if ((await readSession("admin"))?.role === "admin") redirect("/admin");
  return <SignInScreen admin />;
}
