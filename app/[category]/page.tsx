import { notFound } from "next/navigation";
import Board from "@/components/Board";
import { isAdmin } from "@/lib/auth";
import { findCategory, groupLabel } from "@/lib/site";
import { getSite } from "@/lib/store";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<{ group?: string | string[] }> };

export async function generateMetadata({ params }: Props) {
  const category = findCategory((await params).category);
  return category ? { title: category.label, description: category.lead } : {};
}

export default async function Page({ params, searchParams }: Props) {
  const category = findCategory((await params).category);
  if (!category) notFound();
  const [site, admin, query] = await Promise.all([getSite(), isAdmin(), searchParams]);
  const group = typeof query.group === "string" && groupLabel(category.key, query.group) ? query.group : "";
  return (
    <Board
      key={group}
      category={category}
      posts={site.posts.filter((p) => p.category === category.key)}
      admin={admin}
      siteName={site.design.siteName}
      initialGroup={group}
    />
  );
}
