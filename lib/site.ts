export const CATEGORIES = [
  { key: "works", label: "Works", href: "/works" },
  { key: "prompt", label: "Prompt", href: "/prompt" },
  { key: "feedback", label: "Feedback", href: "/feedback" },
] as const;

export type Category = (typeof CATEGORIES)[number]["key"];

export const SNS = [
  { key: "youtube", label: "유튜브" },
  { key: "x", label: "X" },
  { key: "instagram", label: "인스타그램" },
  { key: "threads", label: "스레드" },
  { key: "naverblog", label: "네이버 블로그" },
] as const;

export type SnsKey = (typeof SNS)[number]["key"];

export type Post = {
  id: string;
  category: Category;
  title: string;
  body: string;
  image: string;
  link: string;
  createdAt: string;
  updatedAt: string;
};

export type Design = {
  siteName: string;
  eyebrow: string;
  headline: string;
  footer: string;
  theme: "light" | "dark";
  background: "dots" | "grid" | "none";
  font: "sans" | "serif";
  headlineSize: "s" | "m" | "l";
};

export type Site = {
  posts: Post[];
  sns: Record<SnsKey, string>;
  design: Design;
};

export const DEFAULT_SITE: Site = {
  posts: [],
  sns: { youtube: "", x: "", instagram: "", threads: "", naverblog: "" },
  design: {
    siteName: "GETLYNOW",
    eyebrow: "Your own AI",
    headline: "나만의 AI에 오신 걸 환영합니다",
    footer: "© 2026 GETLYNOW",
    theme: "light",
    background: "dots",
    font: "sans",
    headlineSize: "m",
  },
};

const str = (v: unknown, max: number, fallback = "") =>
  typeof v === "string" ? v.slice(0, max) : fallback;

const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

/** Only http(s) links are kept, so a saved link can never run script. */
export function cleanUrl(v: unknown): string {
  const s = str(v, 500).trim();
  if (!s) return "";
  const withScheme = /^https?:\/\//i.test(s) ? s : "https://" + s;
  try {
    const u = new URL(withScheme);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

/** Images are either files uploaded here or plain http(s) addresses. */
export function cleanImage(v: unknown): string {
  const s = str(v, 500).trim();
  if (/^\/api\/file\/[\w./-]+$/.test(s) && !s.includes("..")) return s;
  return cleanUrl(s);
}

export function isCategory(v: unknown): v is Category {
  return CATEGORIES.some((c) => c.key === v);
}

export function cleanPostInput(v: Record<string, unknown>) {
  return {
    title: str(v.title, 120).trim(),
    body: str(v.body, 20000).replace(/\r\n/g, "\n").trim(),
    image: cleanImage(v.image),
    link: cleanUrl(v.link),
  };
}

export function cleanSns(v: unknown): Site["sns"] {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_SITE.sns };
  for (const s of SNS) out[s.key] = cleanUrl(o[s.key]);
  return out;
}

export function cleanDesign(v: unknown): Design {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const d = DEFAULT_SITE.design;
  return {
    siteName: str(o.siteName, 30, d.siteName).trim() || d.siteName,
    eyebrow: str(o.eyebrow, 60, d.eyebrow).trim(),
    headline: str(o.headline, 80, d.headline).trim() || d.headline,
    footer: str(o.footer, 80, d.footer).trim(),
    theme: pick(o.theme, ["light", "dark"] as const, d.theme),
    background: pick(o.background, ["dots", "grid", "none"] as const, d.background),
    font: pick(o.font, ["sans", "serif"] as const, d.font),
    headlineSize: pick(o.headlineSize, ["s", "m", "l"] as const, d.headlineSize),
  };
}

/** Rebuilds stored data into a known-good shape. */
export function normalize(raw: unknown): Site {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const posts = Array.isArray(o.posts) ? o.posts : [];
  return {
    posts: posts
      .filter((p): p is Record<string, unknown> => !!p && typeof p === "object")
      .filter((p) => isCategory(p.category) && typeof p.id === "string")
      .map((p) => ({
        id: str(p.id, 40),
        category: p.category as Category,
        ...cleanPostInput(p),
        createdAt: str(p.createdAt, 40),
        updatedAt: str(p.updatedAt, 40),
      })),
    sns: cleanSns(o.sns),
    design: cleanDesign(o.design),
  };
}
