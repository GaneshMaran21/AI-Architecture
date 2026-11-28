import { redirect } from "next/navigation";
import { SignInScreen } from "@/components/access/SignInScreen";
import { readSession } from "@/lib/access/store";

export default async function AccessPage() {
  if (await readSession("viewer")) redirect("/");
  return <SignInScreen />;
}
