import Board from "@/components/Board";
import { isAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";

export const metadata = { title: "Prompt" };

export default async function Page() {
  const [site, admin] = await Promise.all([getSite(), isAdmin()]);
  return (
    <Board
      category="prompt"
      title="Prompt"
      posts={site.posts.filter((p) => p.category === "prompt")}
      admin={admin}
    />
  );
}
