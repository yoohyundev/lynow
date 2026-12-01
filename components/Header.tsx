"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/site";

const NAV = [{ key: "home", label: "Home", href: "/" }, ...CATEGORIES];

export default function Header({ siteName, admin }: { siteName: string; admin: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

  function invert(e: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const r = e.currentTarget.getBoundingClientRect();
    root.style.setProperty("--x", (e.clientX || r.left + r.width / 2) + "px");
    root.style.setProperty("--y", (e.clientY || r.top + r.height / 2) + "px");
    const apply = () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !reduce) document.startViewTransition(apply);
    else apply();
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header>
      <Link className="mark" href="/" aria-label={`${siteName} 홈`}>
        <i />
        {siteName}
      </Link>

      <nav aria-label="주요 메뉴">
        {NAV.map((n) => {
          const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
          return (
            <Link key={n.key} href={n.href} aria-current={active ? "page" : undefined}>
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="tools">
        <button className="pill icon" type="button" onClick={invert} aria-label="흑백 반전" title="흑백 반전" />
        {admin ? (
          <>
            <Link className="pill" href="/admin" aria-current={pathname === "/admin" ? "page" : undefined}>
              관리
            </Link>
            <button className="pill" type="button" onClick={logout}>
              로그아웃
            </button>
          </>
        ) : (
          <Link className="pill" href="/admin/login">
            관리자 로그인
          </Link>
        )}
      </div>
    </header>
  );
}
