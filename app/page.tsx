import Link from "next/link";
import Headline from "@/components/Headline";
import Logo from "@/components/Logo";
import { getSite } from "@/lib/store";

export default async function Home() {
  const { design } = await getSite();
  return (
    <section className="hero page">
      {design.eyebrow && <p className="eyebrow">{design.eyebrow}</p>}
      <Headline text={design.headline} />

      {/* App home: shown on phones only. */}
      <div className="home-app">
        <div className="home-note">
          <Logo size={26} />
          <p>
            <b>{design.siteName}</b>
            {design.eyebrow && <span>{design.eyebrow}</span>}
          </p>
        </div>
        <Link className="big solid" href="/works">
          둘러보기
        </Link>
        <div className="big-row">
          <Link className="big" href="/prompt">
            Prompt
          </Link>
          <Link className="big" href="/feedback">
            Feedback
          </Link>
          <Link className="big" href="/guide">
            Guide
          </Link>
        </div>
      </div>
    </section>
  );
}
