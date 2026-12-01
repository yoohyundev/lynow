import { SNS, type Site, type SnsKey } from "@/lib/site";
import InstallApp from "./InstallApp";

const ICONS: Record<SnsKey, React.ReactNode> = {
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10 9.2v5.6l5-2.8z" fill="currentColor" stroke="none" />
    </>
  ),
  x: <path d="M4.5 4.5l15 15M19.5 4.5l-15 15" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="16.9" cy="7.1" r=".9" fill="currentColor" stroke="none" />
    </>
  ),
  threads: (
    <>
      <circle cx="12" cy="12" r="3.4" />
      <path d="M15.4 8.8v4.4a2.3 2.3 0 0 0 4.6 0V12a8 8 0 1 0-3.4 6.6" />
    </>
  ),
  naverblog: (
    <>
      <path d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v9.500a1.5 1.5 0 0 1-1.5 1.500h-5.500L12 20.500l-2.5-3.500H4a1.5 1.5 0 0 1-1.5-1.500V6A1.5 1.5 0 0 1 4 4.5z" />
      <path d="M9.3 13.700V8.300l5.4 5.400V8.3" />
    </>
  ),
};

export default function Footer({ sns, text }: { sns: Site["sns"]; text: string }) {
  return (
    <footer>
      <ul className="sns">
        {SNS.map((s) => {
          const icon = (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {ICONS[s.key]}
            </svg>
          );
          return (
            <li key={s.key}>
              {sns[s.key] ? (
                <a href={sns[s.key]} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                  {icon}
                </a>
              ) : (
                <span className="off" role="img" aria-label={`${s.label} (준비 중)`} title={`${s.label} · 준비 중`}>
                  {icon}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <InstallApp />
      {text && <p className="copy">{text}</p>}
    </footer>
  );
}
