import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { PresentationControls } from "@/components/presentation/PresentationControls";
import { SessionGuard } from "@/components/access/SessionGuard";
import { architectureList } from "@/lib/architectures";
import { requireSession } from "@/lib/access/store";
import { endAdminSession, endSession } from "@/lib/access/actions";

const navigation = architectureList.map(({ meta }) => meta);

export default async function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const watermark = session.role === "viewer"
    ? `Confidential · ${session.label} · ${session.username}`
    : "Confidential · Admin preview";

  return (
    <SessionGuard
      expires={session.expires}
      serverTime={Date.now()}
      viewer={session.role === "viewer" ? session.username : null}
    >
      <Navbar architectures={navigation} />
      <main>{children}</main>
      <PresentationControls architectures={navigation} />
      <div className="fixed bottom-2 left-2 z-[60] flex max-w-[calc(100%-1rem)] flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-white/15 bg-slate-950/90 px-3 py-1.5 text-xs text-slate-200">
        <span className="break-all">{watermark}</span>
        {session.role === "admin" && <Link className="text-cyan-200" href="/admin">Admin</Link>}
        <form action={session.role === "admin" ? endAdminSession : endSession} className="hide-in-presentation">
          <button type="submit" className="text-cyan-200">Sign out</button>
        </form>
      </div>
    </SessionGuard>
  );
}
