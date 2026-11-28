"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  allowAttempt, deletePass, handleCredentialRequest, issuePass, redeemPass,
  requireAdmin, revokePass, saveCredentialRequest, signInAdmin, signOut,
} from "./store";

export interface AccessFormState {
  error?: string;
  pass?: { username: string; code: string; expires: number };
}

export async function logInViewer(_: AccessFormState, form: FormData): Promise<AccessFormState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const code = String(form.get("code") ?? "").trim();
  if (!/^viewer-[a-f0-9]{16}$/.test(username)) {
    return { error: "Enter the generated username starting with viewer-. The client label is used for the watermark." };
  }
  if (!/^[\w-]{32}$/.test(code)) {
    return { error: "Enter the full access code that was issued with this username." };
  }
  if (!await allowAttempt("viewer")) return { error: "Try again in a minute." };
  if (!await redeemPass(username, code)) {
    return { error: "This pass is invalid, expired, or already used. Ask for a new pass." };
  }
  redirect("/");
}

export async function logInAdmin(_: AccessFormState, form: FormData): Promise<AccessFormState> {
  if (!await allowAttempt("admin")) return { error: "Try again in a minute." };
  const password = String(form.get("password") ?? "");
  if (password.length > 1024 || !await signInAdmin(password)) {
    return { error: "Check your admin password." };
  }
  redirect("/admin");
}

export async function endSession() {
  await signOut("viewer");
  redirect("/access");
}

export async function endAdminSession() {
  await signOut("admin");
  redirect("/admin/sign-in");
}

export async function createPass(_: AccessFormState, form: FormData): Promise<AccessFormState> {
  await requireAdmin();
  const label = String(form.get("label") ?? "").trim();
  const replacement = String(form.get("replacement") ?? "");
  const minutes = Number(form.get("minutes"));
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
    return { error: "Enter a lifetime between 1 and 1,440 minutes." };
  }
  if (!replacement && (label.length < 1 || label.length > 100)) {
    return { error: "Enter a client name or email of up to 100 characters." };
  }

  const pass = await issuePass(label, minutes, replacement || undefined);
  if (!pass) return { error: "That pass already has a replacement or no longer exists." };
  revalidatePath("/admin");
  return { pass };
}

export async function disablePass(form: FormData) {
  await requireAdmin();
  await revokePass(String(form.get("username") ?? ""));
  revalidatePath("/admin");
}

export async function removePass(form: FormData) {
  await requireAdmin();
  await deletePass(String(form.get("username") ?? ""));
  revalidatePath("/admin");
}

export interface CredentialRequestState {
  error?: string;
  submitted?: { name: string; email: string };
}

export async function requestCredentials(
  _: CredentialRequestState, form: FormData,
): Promise<CredentialRequestState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name)) {
    return { error: "Enter your name using 2 to 100 characters." };
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address so we can reply." };
  }
  if (!await allowAttempt("request")) return { error: "Too many requests. Try again in a minute." };
  await saveCredentialRequest(name, email);
  return { submitted: { name, email } };
}

export async function markCredentialRequestHandled(form: FormData) {
  await requireAdmin();
  const id = String(form.get("requestId") ?? "");
  const requestedAt = new Date(String(form.get("requestedAt") ?? ""));
  if (!/^[a-f0-9]{64}$/.test(id) || Number.isNaN(requestedAt.getTime())) return;
  await handleCredentialRequest(id, requestedAt);
  revalidatePath("/admin");
}
