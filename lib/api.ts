import "server-only";
import { NextResponse } from "next/server";
import { isAdmin } from "./auth";
import { StoreError } from "./store";

export const fail = (message: string, status = 400) =>
  NextResponse.json({ ok: false, message }, { status });

export const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data });

/** Changes must come from this site itself, not from a form on another site. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/** Runs an admin-only change and turns failures into readable answers. */
export async function adminOnly(req: Request, run: () => Promise<NextResponse>) {
  if (!sameOrigin(req)) return fail("허용되지 않은 요청입니다.", 403);
  if (!(await isAdmin())) return fail("관리자 로그인이 필요합니다.", 401);
  try {
    return await run();
  } catch (e) {
    if (e instanceof StoreError) return fail(e.message, 503);
    console.error(e);
    return fail("저장하지 못했습니다. 잠시 후 다시 시도해 주세요.", 500);
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const v = await req.json();
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}
