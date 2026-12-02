import Link from "next/link";
import { Entry, GroupHead, Tile } from "@/components/Cards";
import Headline from "@/components/Headline";
import { CATEGORIES, SNS, formatDate, handleOf, type Group } from "@/lib/site";
import { getSite } from "@/lib/store";

const pad = (n: number) => String(n).padStart(2, "0");
const [WORKS, ...OTHERS] = CATEGORIES;
const PER_GROUP = 4;

export default async function Home() {
  const { design, posts, sns } = await getSite();
  const works = posts.filter((p) => p.category === WORKS.key);
  const latest = posts.reduce<(typeof posts)[number] | undefined>((a, p) => (!a || p.createdAt > a.createdAt ? p : a), undefined);
  const social = SNS.find((s) => sns[s.key]);

  const groups: readonly Group[] = WORKS.groups;
  const filed = groups.map((g) => ({ ...g, posts: works.filter((p) => p.group === g.key) }));
  const loose = works.filter((p) => !groups.some((g) => g.key === p.group));
  const shelves = [...filed, { key: "", label: filed.some((g) => g.posts.length) ? "Etc" : WORKS.label, posts: loose }].filter((g) => g.posts.length);

  return (
    <div className="home">
      <section className="panel">
        <div className="panel-top">
          {latest ? (
            <Link className="eyebrow" href={`/${latest.category}/${latest.id}`}>
              <i />새 글 · {formatDate(latest.createdAt)} {latest.title}
            </Link>
          ) : (
            <p className="eyebrow">
              <i />
              {design.eyebrow || "Welcome"}
            </p>
          )}
          <span className="hint">Scroll ↓</span>
        </div>
        <div className="panel-bottom">
          <p className="wordmark" aria-hidden="true" style={{ "--n": Array.from(design.siteName).length } as React.CSSProperties}>
            {Array.from(design.siteName.toUpperCase()).map((ch, i) => (
              <span key={i} style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
                {ch}
              </span>
            ))}
          </p>
          <div className="panel-side">
            <Headline text={design.headline} />
            <div className="panel-cta">
              <Link className="btn solid" href="/works">
                View works →
              </Link>
              {social && (
                <a className="btn" href={sns[social.key]} target="_blank" rel="noopener noreferrer">
                  {social.label} {handleOf(sns[social.key])}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="what" aria-label="Works 분류">
        {filed.map((g) => (
          <Link className="what-item ru" key={g.key} href={`/works?group=${g.key}`}>
            <sup>{pad(g.posts.length)}</sup>
            <span>{g.label}</span>
          </Link>
        ))}
      </section>

      {shelves.map((g) => (
        <section className="g" key={g.key || "etc"}>
          <GroupHead label={g.label} count={g.posts.length} href={g.key ? `/works?group=${g.key}` : "/works"} />
          <div className="tiles">
            {g.posts.slice(0, PER_GROUP).map((p) => (
              <Tile key={p.id} post={p} note={`${design.siteName} — ${g.label}`} />
            ))}
          </div>
          {g.posts.length > PER_GROUP && (
            <Link className="more" href={g.key ? `/works?group=${g.key}` : "/works"}>
              View all {g.posts.length} →
            </Link>
          )}
        </section>
      ))}

      {OTHERS.map((c) => {
        const list = posts.filter((p) => p.category === c.key);
        if (!list.length) return null;
        return (
          <section className="g" key={c.key}>
            <GroupHead label={c.label} count={list.length} href={c.href} />
            <div className="index">
              {list.slice(0, 3).map((p, i) => (
                <Entry key={p.id} post={p} no={`${pad(i + 1)} / ${pad(list.length)}`} />
              ))}
            </div>
            {list.length > 3 && (
              <Link className="more" href={c.href}>
                View all {list.length} →
              </Link>
            )}
          </section>
        );
      })}
    </div>
  );
}
