import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "lynow_admin";
const MAX_AGE = 60 * 60 * 24 * 7;

/** Used only when ADMIN_ID / ADMIN_PASSWORD are not set in the hosting settings. */
const DEFAULT_ID = "getlynow";
const DEFAULT_PASSWORD_HASH =
  "57e017c3dc8f6c05a1e332df178a79a7:dce3e3876302af073f0523da70cc2fff2d26aea587514464d24af024ef9124aae8053f70dab8244412697a21cc7eaca257c6be48b08dee0ac1cb169da1b7fe38";

const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

/* Local development only. Kept on the process so every route shares the same key. */
const devStore = globalThis as { __lynowDevSecret?: string };
const devSecret = (devStore.__lynowDevSecret ??= randomBytes(32).toString("hex"));

/** The key that signs sign-in cookies. It must never be something stored in the repository. */
function secret(): string | null {
  const base = process.env.SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN;
  if (base) return createHmac("sha256", base).update("lynow-admin-session").digest("hex");
  return process.env.VERCEL ? null : devSecret;
}

export const canSignIn = () => secret() !== null;

function safeEqual(a: string, b: string) {
  const x = createHmac("sha256", "cmp").update(a).digest();
  const y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
}

export function checkCredentials(id: string, password: string): boolean {
  const idOk = safeEqual(id, process.env.ADMIN_ID || DEFAULT_ID);
  let pwOk: boolean;
  if (process.env.ADMIN_PASSWORD) {
    pwOk = safeEqual(password, process.env.ADMIN_PASSWORD);
  } else {
    const [salt, hash] = DEFAULT_PASSWORD_HASH.split(":");
    const got = scryptSync(password, Buffer.from(salt, "hex"), 64, SCRYPT);
    pwOk = timingSafeEqual(got, Buffer.from(hash, "hex"));
  }
  return idOk && pwOk;
}

function sign(payload: string, key: string) {
  return createHmac("sha256", key).update(payload).digest("hex");
}

export async function startSession() {
  const key = secret();
  if (!key) throw new Error("no session secret");
  const payload = `v1.${Date.now() + MAX_AGE * 1000}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, key)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const key = secret();
  if (!key) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const i = value.lastIndexOf(".");
  if (i < 0) return false;
  const payload = value.slice(0, i);
  if (!safeEqual(value.slice(i + 1), sign(payload, key))) return false;
  const expires = Number(payload.split(".")[1]);
  return Number.isFinite(expires) && expires > Date.now();
}

/* ── sign-in attempt limit (per server instance) ── */
const attempts = new Map<string, { count: number; until: number }>();

export function attemptAllowed(ip: string) {
  const a = attempts.get(ip);
  return !a || a.count < 5 || a.until < Date.now();
}

export function recordAttempt(ip: string, ok: boolean) {
  if (ok) return void attempts.delete(ip);
  const a = attempts.get(ip);
  const fresh = !a || a.until < Date.now();
  attempts.set(ip, { count: fresh ? 1 : a.count + 1, until: Date.now() + 10 * 60 * 1000 });
  if (attempts.size > 5000) attempts.clear();
}
