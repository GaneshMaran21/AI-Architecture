"use client";

import { useActionState } from "react";
import { createPass } from "@/lib/access/actions";
import { formatAccessDate } from "@/lib/access/formatDate";

export function PassForm({ replacement, replaced = false }: {
  replacement?: string;
  replaced?: boolean;
}) {
  const [state, action, pending] = useActionState(createPass, {});

  const form = (
    <form action={action} className="grid gap-3">
      {replacement ? (
        <input type="hidden" name="replacement" value={replacement} />
      ) : (
        <label className="grid gap-2 text-sm">
          Client label (watermark only)
          <input className="access-input" name="label" required maxLength={100} />
        </label>
      )}
      {!replaced && <label className="grid gap-2 text-sm">
        Lifetime (minutes)
        <input className="access-input w-28" type="number" name="minutes"
          min={1} max={1440} defaultValue={30} required />
      </label>}
      {!replaced && <button className="access-button justify-self-start" disabled={pending}>
        {pending ? "Issuing…" : replacement ? "Rotate pass" : "Issue pass"}
      </button>}
      {state.error && <p role="alert" className="text-sm text-rose-300">{state.error}</p>}
      {state.pass && (
        <div role="status" className="rounded-xl border border-cyan-400/30 bg-slate-950 p-4 text-sm">
          <p className="mb-2 text-cyan-200">Share these credentials privately. The code is shown here once.</p>
          <p>Generated username <code className="break-all text-white">{state.pass.username}</code></p>
          <p>Access code <code className="break-all text-white">{state.pass.code}</code></p>
          <p className="mt-2 text-slate-400">
            Expires{" "}
            <time dateTime={new Date(state.pass.expires).toISOString()}>
              {formatAccessDate(state.pass.expires)}
            </time>
          </p>
        </div>
      )}
    </form>
  );

  if (!replacement) return form;
  if (replaced && !state.pass) return <p className="text-sm text-slate-400">Replacement issued</p>;
  return (
    <details className="text-sm" open={state.pass ? true : undefined}>
      <summary className="cursor-pointer text-cyan-200">Issue replacement</summary>
      <div className="mt-3">{form}</div>
    </details>
  );
}
