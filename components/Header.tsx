"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/site";
import Logo from "./Logo";

/* Tab icons, shown when the menu becomes the bottom tab bar on phones. */
const TAB_ICONS: Record<string, React.ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.500h-5V20H5a1 1 0 0 1-1-1z" />,
  works: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
    </>
  ),
  prompt: <path d="M5 7l5 5-5 5M12.5 17.500H19" />,
  feedback: <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-6l-4.500 3.500V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />,
  guide: <path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10" />,
};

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
        <Logo />
        <span>{siteName}</span>
      </Link>

      <nav aria-label="주요 메뉴">
        {NAV.map((n) => {
          const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
          return (
            <Link key={n.key} href={n.href} aria-current={active ? "page" : undefined}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {TAB_ICONS[n.key]}
              </svg>
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="tools">
        <button className="pill icon" type="button" onClick={invert} aria-label="밝게/어둡게" title="밝게/어둡게" />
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
