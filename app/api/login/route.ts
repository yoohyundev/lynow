import { attemptAllowed, canSignIn, checkCredentials, recordAttempt, startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin } from "@/lib/api";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("허용되지 않은 요청입니다.", 403);
  if (!canSignIn()) return fail("저장소가 아직 연결되지 않아 로그인할 수 없습니다.", 503);

  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (!attemptAllowed(ip)) return fail("로그인 시도가 너무 많습니다. 10분 뒤에 다시 시도해 주세요.", 429);

  const body = await readJson(req);
  const id = typeof body.id === "string" ? body.id.slice(0, 100) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";

  const valid = checkCredentials(id, password);
  recordAttempt(ip, valid);
  if (!valid) return fail("아이디 또는 비밀번호가 올바르지 않습니다.", 401);

  await startSession();
  return ok();
}
