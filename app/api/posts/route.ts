import { randomUUID } from "crypto";
import { adminOnly, fail, ok, readJson } from "@/lib/api";
import { cleanPostInput, isCategory } from "@/lib/site";
import { updateSite } from "@/lib/store";

export async function POST(req: Request) {
  return adminOnly(req, async () => {
    const body = await readJson(req);
    if (!isCategory(body.category)) return fail("카테고리가 올바르지 않습니다.");
    const input = cleanPostInput(body, body.category);
    if (!input.title) return fail("제목을 입력해 주세요.");

    const now = new Date().toISOString();
    const post = { id: randomUUID(), category: body.category, ...input, createdAt: now, updatedAt: now };
    await updateSite((site) => {
      site.posts.unshift(post);
    });
    return ok({ post });
  });
}
