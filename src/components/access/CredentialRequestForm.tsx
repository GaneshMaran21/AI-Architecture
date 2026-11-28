"use client";

import { Mail, MessageCircle } from "lucide-react";
import { useActionState } from "react";
import { requestCredentials } from "@/lib/access/actions";

export function CredentialRequestForm() {
  const [state, action, pending] = useActionState(requestCredentials, {});
  const submitted = state.submitted;

  return (
    <details className="mt-6 border-t border-white/10 pt-4 text-sm" open={state.error || submitted ? true : undefined}>
      <summary className="cursor-pointer font-semibold text-sky-200 hover:text-white">
        Request credentials
      </summary>
      {submitted ? (
        <div className="mt-3 grid gap-3">
          <p role="status" className="text-emerald-200">
            Request received. The demo owner can reply to {submitted.email}.
          </p>
          <p className="text-slate-300">You can also send a direct message.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <a
              className="inline-flex items-center gap-2 text-sky-200 hover:text-white"
              href={`mailto:ganesh6kumaran@gmail.com?subject=${encodeURIComponent("Demo access request")}&body=${notice(submitted)}`}
            >
              <Mail className="size-4" aria-hidden="true" /> Email
            </a>
            <a
              className="inline-flex items-center gap-2 text-sky-200 hover:text-white"
              href={`https://wa.me/918903835974?text=${notice(submitted)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <form action={action} className="mt-4 grid gap-3">
          <label className="grid gap-1.5 text-slate-200">
            Your name
            <input name="name" className="access-input" autoComplete="name" minLength={2} maxLength={100} required />
          </label>
          <label className="grid gap-1.5 text-slate-200">
            Your email
            <input name="email" className="access-input" type="email" autoComplete="email" maxLength={254} required />
          </label>
          {state.error && <p role="alert" className="text-rose-300">{state.error}</p>}
          <button className="access-button justify-self-start" disabled={pending}>
            {pending ? "Submitting…" : "Submit request"}
          </button>
        </form>
      )}
    </details>
  );
}

function notice({ name, email }: { name: string; email: string }) {
  return encodeURIComponent(`Hi Ganesh, I’d like credentials to view the Enterprise AI Architectures demo.\n\nName: ${name}\nEmail: ${email}`);
}
