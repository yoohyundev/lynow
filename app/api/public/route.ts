import { getSite } from "@/lib/store";

/* Read-only copy of what the pages already show, for the app versions of this site. */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "no-store",
};

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const site = await getSite();
  const origin = new URL(req.url).origin;
  const abs = (v: string) => (v.startsWith("/") ? origin + v : v);
  return Response.json(
    {
      siteName: site.design.siteName,
      headline: site.design.headline,
      eyebrow: site.design.eyebrow,
      sns: site.sns,
      posts: site.posts.map((p) => ({ ...p, image: p.image ? abs(p.image) : "" })),
    },
    { headers: CORS },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
