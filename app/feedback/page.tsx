import Board from "@/components/Board";
import { isAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";

export const metadata = { title: "Feedback" };

export default async function Page() {
  const [site, admin] = await Promise.all([getSite(), isAdmin()]);
  return (
    <Board
      category="feedback"
      title="Feedback"
      posts={site.posts.filter((p) => p.category === "feedback")}
      admin={admin}
    />
  );
}
