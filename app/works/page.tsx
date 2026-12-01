import Board from "@/components/Board";
import { isAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";

export const metadata = { title: "Works" };

export default async function Page() {
  const [site, admin] = await Promise.all([getSite(), isAdmin()]);
  return (
    <Board
      category="works"
      title="Works"
      posts={site.posts.filter((p) => p.category === "works")}
      admin={admin}
    />
  );
}
