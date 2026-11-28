import { readSession, readShowcaseSession } from "@/lib/access/store";

export async function GET(request: Request) {
  const adminOnly = new URL(request.url).searchParams.get("admin") === "1";
  const session = adminOnly ? await readSession("admin") : await readShowcaseSession(true);
  const headers = { "Cache-Control": "private, no-store" };
  if (!session) return new Response(null, { status: 401, headers });

  return Response.json({
    viewer: session.role === "viewer" ? session.username : null,
    remaining: session.expires - Date.now(),
  }, { headers });
}
