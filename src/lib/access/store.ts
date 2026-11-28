import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { MongoClient } from "mongodb";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = {
  admin: "showcase_admin_session",
  viewer: "showcase_viewer_session",
} as const;
type Role = keyof typeof COOKIE;
const attemptLimits = { admin: 10, viewer: 60, request: 10 };
const MINUTE = 60_000;

interface PassRecord {
  _id: string;
  label: string;
  secret: string;
  expires: number;
  revoked: number | null;
  session: string | null;
  last_seen: number | null;
  replaced: boolean;
}

interface CredentialRequest {
  _id: string;
  name: string;
  email: string;
  requestedAt: Date;
  handledAt: Date | null;
}

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Configure MONGODB_URI to enable showcase access.");

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 10 });
  try {
    await client.connect();
    const db = client.db("AI-architecture");
    const passes = db.collection<PassRecord>("user_access");
    const admins = db.collection<{ _id: string; expires: Date }>("admin_sessions");
    const requests = db.collection<CredentialRequest>("credential_requests");
    const attempts = db.collection<{ _id: string; count: number; expires: Date }>("sign_in_attempts");

    await Promise.all([
      passes.createIndexes([
        { key: { expires: -1 } },
        { key: { session: 1 }, unique: true, partialFilterExpression: { session: { $type: "string" } } },
      ]),
      admins.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
      requests.createIndex({ handledAt: 1, requestedAt: -1 }),
      attempts.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    ]);
    return { client, passes, admins, attempts, requests };
  } catch (error) {
    await client.close();
    throw error;
  }
}

let connection: ReturnType<typeof connect> | undefined;

function database() {
  connection ??= connect().catch((error: unknown) => {
    connection = undefined;
    throw error;
  });
  return connection;
}

const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const secret = () => randomBytes(24).toString("base64url");

function adminPassword() {
  const password = process.env.SHOWCASE_ADMIN_PASSWORD ?? "";
  return password.length >= 12 ? password : null;
}

function adminSignature(nonce: string, password: string) {
  return createHmac("sha256", password).update("showcase-admin-session." + nonce).digest("base64url");
}

export async function allowAttempt(scope: keyof typeof attemptLimits) {
  const { attempts } = await database();
  const window = Math.floor(Date.now() / MINUTE);
  const attempt = await attempts.findOneAndUpdate(
    { _id: `${scope}:${window}` },
    { $inc: { count: 1 }, $setOnInsert: { expires: new Date((window + 2) * MINUTE) } },
    { upsert: true, returnDocument: "after" },
  );
  return attempt !== null && attempt.count <= attemptLimits[scope];
}

async function setSession(role: Role, token: string, expires: number) {
  (await cookies()).set(COOKIE[role], token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
}

export async function signInAdmin(password: string) {
  const configured = adminPassword();
  if (!configured || !timingSafeEqual(Buffer.from(hash(password)), Buffer.from(hash(configured)))) {
    return false;
  }

  const nonce = secret();
  const token = `${nonce}.${adminSignature(nonce, configured)}`;
  const expires = Date.now() + 8 * 60 * MINUTE;
  const { admins } = await database();
  await admins.insertOne({ _id: hash(token), expires: new Date(expires) });
  await setSession("admin", token, expires);
  return true;
}

export async function redeemPass(username: string, code: string) {
  const { passes } = await database();
  const token = secret();
  const now = Date.now();
  const pass = await passes.findOneAndUpdate(
    { _id: username, secret: hash(code), expires: { $gt: now }, revoked: null, session: null },
    { $set: { session: hash(token), last_seen: now } },
    { projection: { expires: 1 } },
  );
  if (!pass) return false;
  await setSession("viewer", token, pass.expires);
  return true;
}

export type Session =
  | { role: "admin"; expires: number }
  | { role: "viewer"; expires: number; label: string; username: string };

export async function readSession(role: Role, trackViewer = false): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE[role])?.value;
  if (!token) return null;

  if (role === "admin") {
    const match = /^([\w-]{32})\.([\w-]{43})$/.exec(token);
    const password = adminPassword();
    if (!match || !password || !timingSafeEqual(
      Buffer.from(match[2]), Buffer.from(adminSignature(match[1], password)),
    )) return null;

    const { admins } = await database();
    const admin = await admins.findOne({ _id: hash(token), expires: { $gt: new Date() } });
    return admin ? { role: "admin", expires: admin.expires.getTime() } : null;
  }

  if (!/^[\w-]{32}$/.test(token)) return null;
  const { passes } = await database();
  const now = Date.now();
  const filter = { session: hash(token), revoked: null, expires: { $gt: now } };
  const projection = { label: 1, expires: 1 };
  const pass = trackViewer
    ? await passes.findOneAndUpdate(filter, { $set: { last_seen: now } }, { projection })
    : await passes.findOne(filter, { projection });

  return pass ? { role: "viewer", username: pass._id, label: pass.label, expires: pass.expires } : null;
}

export async function readShowcaseSession(trackViewer = false) {
  return await readSession("viewer", trackViewer) ?? await readSession("admin");
}

export async function requireSession() {
  const session = await readShowcaseSession();
  if (!session) redirect("/access");
  return session;
}

export async function requireAdmin() {
  const session = await readSession("admin");
  if (session?.role !== "admin") redirect("/admin/sign-in");
  return session;
}

export async function signOut(role: Role) {
  const jar = await cookies();
  const token = jar.get(COOKIE[role])?.value;
  if (token) {
    const { admins, passes } = await database();
    const tokenHash = hash(token);
    if (role === "admin") {
      await admins.deleteOne({ _id: tokenHash });
    } else {
      await passes.updateOne({ session: tokenHash, revoked: null }, { $set: { revoked: Date.now() } });
    }
  }
  jar.delete(COOKIE[role]);
}

export async function listPasses() {
  const { passes } = await database();
  const records = await passes.find({}, {
    projection: { label: 1, expires: 1, revoked: 1, last_seen: 1, replaced: 1 },
  }).sort({ expires: -1 }).limit(200).toArray();
  return records.map(({ _id, label, expires, revoked, last_seen, replaced }) => ({
    username: _id, label, expires, revoked, last_seen, replaced,
  }));
}

export async function issuePass(label: string, minutes: number, replacement?: string) {
  const { client, passes } = await database();
  const username = `viewer-${randomBytes(8).toString("hex")}`;
  const code = secret();
  const expires = Date.now() + minutes * MINUTE;
  const record: PassRecord = {
    _id: username, label, expires, secret: hash(code),
    revoked: null, session: null, last_seen: null, replaced: false,
  };

  if (!replacement) {
    await passes.insertOne(record);
    return { username, code, expires };
  }

  return client.withSession((session) => session.withTransaction(async () => {
    const previous = await passes.findOneAndUpdate(
      { _id: replacement, replaced: false },
      [{ $set: { replaced: true, revoked: { $ifNull: ["$revoked", Date.now()] } } }],
      { session, projection: { label: 1 } },
    );
    if (!previous) return null;
    await passes.insertOne({ ...record, label: previous.label }, { session });
    return { username, code, expires };
  }));
}

export async function revokePass(username: string) {
  const { passes } = await database();
  await passes.updateOne({ _id: username, revoked: null }, { $set: { revoked: Date.now() } });
}

export async function deletePass(username: string) {
  const { passes } = await database();
  await passes.deleteOne({ _id: username });
}

export async function saveCredentialRequest(name: string, email: string) {
  const { requests } = await database();
  await requests.updateOne(
    { _id: hash(email) },
    { $set: { name, email, requestedAt: new Date(), handledAt: null } },
    { upsert: true },
  );
}

export async function listCredentialRequests() {
  const { requests } = await database();
  return requests.find({ handledAt: null }).sort({ requestedAt: -1 }).limit(100).toArray();
}

export async function handleCredentialRequest(id: string, requestedAt: Date) {
  const { requests } = await database();
  await requests.updateOne(
    { _id: id, requestedAt, handledAt: null },
    { $set: { handledAt: new Date() } },
  );
}
