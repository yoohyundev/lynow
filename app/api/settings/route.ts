import { adminOnly, ok, readJson } from "@/lib/api";
import { cleanDesign, cleanSns } from "@/lib/site";
import { updateSite } from "@/lib/store";

export async function PUT(req: Request) {
  return adminOnly(req, async () => {
    const body = await readJson(req);
    await updateSite((site) => {
      if (body.sns) site.sns = cleanSns(body.sns);
      if (body.design) site.design = cleanDesign({ ...site.design, ...(body.design as object) });
    });
    return ok();
  });
}
