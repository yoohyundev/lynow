import "server-only";
import { cache } from "react";
import { promises as fs } from "fs";
import path from "path";
import { get, put } from "@vercel/blob";
import { DEFAULT_SITE, normalize, type Site } from "./site";

const DATA_PATH = "site/data.json";
const LOCAL_DIR = path.join(process.cwd(), ".data");

type Access = "private" | "public";

export class StoreError extends Error {}

const hasBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const onVercel = () => !!process.env.VERCEL;

/** True when edits can actually be saved in this environment. */
export const canSave = () => hasBlob() || !onVercel();

let knownAccess: Access | null =
  process.env.BLOB_ACCESS === "public" || process.env.BLOB_ACCESS === "private"
    ? process.env.BLOB_ACCESS
    : null;

/**
 * A store is created as private or public; try the remembered kind first.
 * A null result means "nothing found", which the wrong kind also reports, so it never settles the kind.
 */
async function withAccess<T>(run: (access: Access) => Promise<T>): Promise<T> {
  const order: Access[] = knownAccess ? [knownAccess] : ["private", "public"];
  let firstError: unknown;
  let failed = false;
  let empty: T | undefined;
  let gotEmpty = false;
  for (const access of order) {
    try {
      const result = await run(access);
      if (result === null) {
        empty = result;
        gotEmpty = true;
        continue;
      }
      knownAccess = access;
      return result;
    } catch (e) {
      firstError ??= e;
      failed = true;
    }
  }
  if (gotEmpty) return empty as T;
  if (failed) throw firstError;
  throw new Error("no store access");
}

async function streamToBuffer(stream: ReadableStream<Uint8Array>) {
  return Buffer.from(await new Response(stream).arrayBuffer());
}

export async function readFile(pathname: string) {
  if (hasBlob()) {
    return withAccess(async (access) => {
      const res = await get(pathname, { access });
      if (!res || res.statusCode !== 200) return null;
      return { data: await streamToBuffer(res.stream), contentType: res.blob.contentType };
    });
  }
  if (onVercel()) return null;
  try {
    const data = await fs.readFile(path.join(LOCAL_DIR, pathname));
    return { data, contentType: "application/octet-stream" };
  } catch {
    return null;
  }
}

export async function writeFile(pathname: string, data: Buffer, contentType: string) {
  if (hasBlob()) {
    await withAccess((access) =>
      put(pathname, data, { access, contentType, addRandomSuffix: false, allowOverwrite: true }),
    );
    return;
  }
  if (onVercel()) throw new StoreError("저장소가 아직 연결되지 않아 저장할 수 없습니다.");
  const file = path.join(LOCAL_DIR, pathname);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
}

type Loaded = { site: Site; etag: string | null };

async function load(): Promise<Loaded> {
  if (hasBlob()) {
    const found = await withAccess<Loaded | null>(async (access) => {
      const res = await get(DATA_PATH, { access, useCache: false });
      if (!res || res.statusCode !== 200) return null;
      const text = (await streamToBuffer(res.stream)).toString("utf8");
      // A compressed read reports a weak tag (W/"…"); saving only accepts the plain one.
      return { site: normalize(JSON.parse(text)), etag: res.blob.etag?.replace(/^W\//, "") ?? null };
    });
    return found ?? { site: structuredClone(DEFAULT_SITE), etag: null };
  }
  if (!onVercel()) {
    try {
      const text = await fs.readFile(path.join(LOCAL_DIR, DATA_PATH), "utf8");
      return { site: normalize(JSON.parse(text)), etag: null };
    } catch {
      /* no local data yet */
    }
  }
  return { site: structuredClone(DEFAULT_SITE), etag: null };
}

/** Read once per page view, however many parts of the page ask for it. */
export const getSite = cache(async (): Promise<Site> => {
  try {
    return (await load()).site;
  } catch (e) {
    console.error("site data could not be read", e);
    return structuredClone(DEFAULT_SITE);
  }
});

/** Reads the latest data, applies the change and saves; retries if someone else saved in between. */
export async function updateSite(change: (site: Site) => void): Promise<Site> {
  if (!canSave()) throw new StoreError("저장소가 아직 연결되지 않아 저장할 수 없습니다.");
  let lastError: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    const { site, etag } = await load();
    change(site);
    const body = Buffer.from(JSON.stringify(site), "utf8");
    try {
      if (hasBlob()) {
        await withAccess((access) =>
          put(DATA_PATH, body, {
            access,
            contentType: "application/json",
            addRandomSuffix: false,
            allowOverwrite: true,
            ...(etag ? { ifMatch: etag } : {}),
          }),
        );
      } else {
        await writeFile(DATA_PATH, body, "application/json");
      }
      return site;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}
