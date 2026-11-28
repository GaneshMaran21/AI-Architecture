import Link from "next/link";
import { AdminRefresh } from "@/components/access/AdminRefresh";
import { SessionGuard } from "@/components/access/SessionGuard";
import { PassForm } from "@/components/access/PassForm";
import { disablePass, endAdminSession, markCredentialRequestHandled, removePass } from "@/lib/access/actions";
import { formatAccessDate } from "@/lib/access/formatDate";
import { listCredentialRequests, listPasses, requireAdmin } from "@/lib/access/store";

export default async function AdminPage() {
  const session = await requireAdmin();
  const [requests, passes] = await Promise.all([listCredentialRequests(), listPasses()]);
  const now = Date.now();

  return (
    <SessionGuard expires={session.expires} serverTime={now} viewer={null} adminOnly signInPath="/admin/sign-in">
      <section className="mx-auto grid max-w-4xl gap-8 px-5 py-12 text-slate-200">
        <AdminRefresh />
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold text-white">Client access</h1>
          <div className="flex items-center gap-4 text-sm">
            <Link className="text-cyan-200" href="/">Open showcase</Link>
            <form action={endAdminSession}><button type="submit">Sign out</button></form>
          </div>
        </header>
        <section className="glass grid gap-4 rounded-2xl p-6">
          <h2 className="text-xl font-semibold">Credential requests</h2>
          {requests.length === 0 && <p className="text-sm text-slate-400">No pending requests.</p>}
          {requests.map(({ _id, name, email, requestedAt }) => (
            <article key={_id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4">
              <div className="min-w-0">
                <p className="break-words font-semibold text-white">{name}</p>
                <a className="break-all text-sm text-cyan-200 hover:underline" href={`mailto:${encodeURIComponent(email)}?subject=Enterprise%20AI%20demo%20access`}>
                  {email}
                </a>
                <time className="mt-1 block text-xs text-slate-400" dateTime={requestedAt.toISOString()}>
                  {formatAccessDate(requestedAt)}
                </time>
              </div>
              <form action={markCredentialRequestHandled}>
                <input type="hidden" name="requestId" value={_id} />
                <input type="hidden" name="requestedAt" value={requestedAt.toISOString()} />
                <button className="text-sm font-semibold text-slate-200 hover:text-white" type="submit">
                  Mark handled
                </button>
              </form>
            </article>
          ))}
        </section>
        <section className="glass grid gap-4 rounded-2xl p-6">
          <h2 className="text-xl font-semibold">Issue a single-use pass</h2>
          <p className="text-sm text-slate-400">
            The timer starts at issuance. Give the client the demo link, username, and access code.
          </p>
          <PassForm />
        </section>
        <section className="grid gap-3">
          <h2 className="text-xl font-semibold">Recent passes</h2>
          <p className="text-sm text-slate-400">Online means the viewer checked in during the last 15 seconds.</p>
          {passes.length === 0 && <p className="text-slate-400">No passes issued yet.</p>}
          {passes.map((pass) => {
            const status = pass.revoked ? "Revoked" : pass.expires <= now ? "Expired"
              : !pass.last_seen ? "Ready to redeem" : now - pass.last_seen <= 15_000 ? "Online" : "Signed in";
            return (
              <article key={pass.username} className="glass grid gap-4 rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="break-all font-semibold text-white">{pass.label}</h3>
                    <p className="break-all text-sm text-slate-300">{pass.username}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {status} · Expires{" "}
                      <time dateTime={new Date(pass.expires).toISOString()}>
                        {formatAccessDate(pass.expires)}
                      </time>
                    </p>
                  </div>
                  {pass.expires > now && !pass.revoked && (
                    <form action={disablePass}>
                      <input type="hidden" name="username" value={pass.username} />
                      <button className="text-sm text-rose-300" type="submit">Revoke</button>
                    </form>
                  )}
                </div>
                <PassForm replacement={pass.username} replaced={pass.replaced} />
                <details className="text-sm">
                  <summary className="cursor-pointer text-rose-300">Delete pass</summary>
                  <form action={removePass} className="mt-2 flex flex-wrap items-center gap-3">
                    <input type="hidden" name="username" value={pass.username} />
                    <p className="text-slate-400">Permanently remove this pass and end its access?</p>
                    <button className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-rose-200" type="submit">
                      Confirm delete
                    </button>
                  </form>
                </details>
              </article>
            );
          })}
        </section>
      </section>
    </SessionGuard>
  );
}
