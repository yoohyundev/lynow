import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { canSignIn, isAdmin } from "@/lib/auth";

export const metadata = { title: "관리자 로그인" };

export default async function Page() {
  if (await isAdmin()) redirect("/admin");
  return <LoginForm ready={canSignIn()} />;
}
