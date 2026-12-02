import { notFound } from "next/navigation";
import Board from "@/components/Board";
import Contact from "@/components/Contact";
import { isAdmin } from "@/lib/auth";
import { findCategory } from "@/lib/site";
import { getSite } from "@/lib/store";

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props) {
  const category = findCategory((await params).category);
  return category ? { title: category.label } : {};
}

export default async function Page({ params }: Props) {
  const category = findCategory((await params).category);
  if (!category) notFound();
  const [site, admin] = await Promise.all([getSite(), isAdmin()]);
  return (
    <>
      <Board
        category={category}
        posts={site.posts.filter((p) => p.category === category.key)}
        admin={admin}
        siteName={site.design.siteName}
      />
      {category.key === "feedback" && <Contact sns={site.sns} />}
    </>
  );
}
