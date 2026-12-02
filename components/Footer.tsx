import Link from "next/link";
import { CATEGORIES, SNS, handleOf, type Site } from "@/lib/site";
import InstallApp from "./InstallApp";

const [WORKS, ...OTHERS] = CATEGORIES;

/** The closing block on every page: contact rows, an index of the site, and the name in giant type. */
export default function Footer({ sns, text, siteName }: { sns: Site["sns"]; text: string; siteName: string }) {
  const links = SNS.filter((s) => sns[s.key]);
  return (
    <footer>
      {links.length > 0 && (
        <div className="f-row">
          <p className="f-label">Contact</p>
          <ul className="f-contact">
            {links.map((s) => (
              <li key={s.key}>
                <a href={sns[s.key]} target="_blank" rel="noopener noreferrer">
                  <span>{s.label}</span>
                  <b>{handleOf(sns[s.key])}</b>
                  <i aria-hidden="true">↗</i>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="f-row">
        <p className="f-label">Index</p>
        <div className="f-index">
          {WORKS.groups.map((g) => (
            <Link key={g.key} href={`/works?group=${g.key}`}>
              {g.label}
            </Link>
          ))}
          {OTHERS.map((c) => (
            <Link key={c.key} href={c.href}>
              {c.label}
            </Link>
          ))}
        </div>
      </div>
      <p className="f-mark" aria-hidden="true" style={{ "--n": Array.from(siteName).length } as React.CSSProperties}>
        {siteName.toUpperCase()}
      </p>
      <div className="f-end">
        <span>{text}</span>
        <InstallApp />
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
