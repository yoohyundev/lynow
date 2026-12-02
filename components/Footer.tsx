import Link from "next/link";
import { CATEGORIES, SNS, handleOf, type Site } from "@/lib/site";
import InstallApp from "./InstallApp";
import Logo from "./Logo";

const [WORKS, ...OTHERS] = CATEGORIES;

/** The closing card on every page: the name, small bubble links for contact, and an index of the site. */
export default function Footer({ sns, text, siteName }: { sns: Site["sns"]; text: string; siteName: string }) {
  const links = SNS.filter((s) => sns[s.key]);
  return (
    <footer>
      <div className="f-top">
        <p className="f-brand">
          <Logo size={34} />
          {siteName.toUpperCase()}
        </p>
        <div className="f-cols">
          {links.length > 0 && (
            <div className="f-col">
              <p className="f-label">Contact</p>
              <ul className="f-contact">
                {links.map((s) => (
                  <li key={s.key}>
                    <a href={sns[s.key]} target="_blank" rel="noopener noreferrer">
                      <i aria-hidden="true" />
                      <span>{s.label}</span>
                      <b>{handleOf(sns[s.key])}</b>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="f-col">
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
        </div>
      </div>
      <div className="f-end">
        <span>{text}</span>
        <InstallApp />
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
