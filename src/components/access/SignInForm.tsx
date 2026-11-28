"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { logInAdmin, logInViewer } from "@/lib/access/actions";

export function SignInForm({ admin = false }: { admin?: boolean }) {
  const [state, action, pending] = useActionState(admin ? logInAdmin : logInViewer, {});

  return (
    <form action={action} className="access-sign-in-form grid gap-4">
      {!admin && (
        <label className="grid gap-2 text-sm text-slate-200">
          Generated username
          <input className="access-input" name="username" placeholder="viewer-…" autoComplete="username"
            autoCapitalize="none" spellCheck={false} required maxLength={40} />
        </label>
      )}
      <label className="grid gap-2 text-sm text-slate-200">
        {admin ? "Admin password" : "Access code"}
        <input className="access-input" name={admin ? "password" : "code"}
          type="password" autoComplete={admin ? "current-password" : "off"} required />
      </label>
      {state.error && <p role="alert" className="text-sm text-rose-300">{state.error}</p>}
      <button className="access-button mt-2 flex items-center justify-center gap-2" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
        {!pending && <ArrowRight className="size-4" aria-hidden="true" />}
      </button>
    </form>
  );
}
