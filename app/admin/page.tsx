import { redirect } from "next/navigation";
import AdminPanel from "@/components/AdminPanel";
import { isAdmin } from "@/lib/auth";
import { canSave, getSite } from "@/lib/store";

export const metadata = { title: "관리" };

export default async function Page() {
  if (!(await isAdmin())) redirect("/admin/login");
  const site = await getSite();
  const counts = Object.fromEntries(
    ["works", "prompt", "feedback"].map((k) => [k, site.posts.filter((p) => p.category === k).length]),
  );
  return <AdminPanel sns={site.sns} design={site.design} counts={counts} canSave={canSave()} />;
}
