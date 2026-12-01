import { randomUUID } from "crypto";
import { adminOnly, fail, ok } from "@/lib/api";
import { writeFile } from "@/lib/store";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const MAX = 4 * 1024 * 1024;

export async function POST(req: Request) {
  return adminOnly(req, async () => {
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return fail("이미지 파일을 선택해 주세요.");
    const ext = TYPES[file.type];
    if (!ext) return fail("JPG, PNG, WebP, GIF, AVIF 이미지만 올릴 수 있습니다.");
    if (file.size > MAX) return fail("이미지는 4MB 이하만 올릴 수 있습니다.");

    const name = `${randomUUID()}.${ext}`;
    await writeFile(`site/images/${name}`, Buffer.from(await file.arrayBuffer()), file.type);
    return ok({ url: `/api/file/images/${name}` });
  });
}
