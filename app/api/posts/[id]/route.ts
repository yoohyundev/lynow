import { adminOnly, fail, ok, readJson } from "@/lib/api";
import { cleanPostInput } from "@/lib/site";
import { updateSite } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  return adminOnly(req, async () => {
    const raw = await readJson(req);
    const input = cleanPostInput(raw);
    if (!input.title) return fail("제목을 입력해 주세요.");
    let found = false;
    await updateSite((site) => {
      const post = site.posts.find((p) => p.id === id);
      if (!post) return;
      found = true;
      Object.assign(post, cleanPostInput(raw, post.category), { updatedAt: new Date().toISOString() });
    });
    return found ? ok() : fail("글을 찾을 수 없습니다.", 404);
  });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const { id } = await params;
  return adminOnly(req, async () => {
    let found = false;
    await updateSite((site) => {
      const before = site.posts.length;
      site.posts = site.posts.filter((p) => p.id !== id);
      found = site.posts.length < before;
    });
    return found ? ok() : fail("글을 찾을 수 없습니다.", 404);
  });
}
