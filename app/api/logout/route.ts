import { endSession } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/api";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("허용되지 않은 요청입니다.", 403);
  await endSession();
  return ok();
}
