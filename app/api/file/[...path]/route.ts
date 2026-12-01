import { readFile } from "@/lib/store";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const name = path.join("/");
  const match = /^images\/[0-9a-f-]{36}\.(jpg|png|webp|gif|avif)$/.exec(name);
  if (!match) return new Response("Not found", { status: 404 });

  const file = await readFile(`site/${name}`).catch(() => null);
  if (!file) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(file.data), {
    headers: {
      "content-type": TYPES[match[1]],
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
