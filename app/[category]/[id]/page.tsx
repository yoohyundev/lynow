import Link from "next/link";
import { notFound } from "next/navigation";
import PostActions, { CopyButton } from "@/components/PostActions";
import { isAdmin } from "@/lib/auth";
import { findCategory, formatDate } from "@/lib/site";
import { getSite } from "@/lib/store";

type Props = { params: Promise<{ category: string; id: string }> };

async function find({ params }: Props) {
  const { category: key, id } = await params;
  const category = findCategory(key);
  if (!category) return null;
  const posts = (await getSite()).posts.filter((p) => p.category === category.key);
  const at = posts.findIndex((p) => p.id === id);
  return at < 0 ? null : { category, posts, at, post: posts[at] };
}

export async function generateMetadata(props: Props) {
  const found = await find(props);
  return found ? { title: found.post.title, description: found.post.body.slice(0, 120) || undefined } : {};
}

/** Shows text as written, turning web addresses into links. */
function Body({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s<>"']+)/g).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function Page(props: Props) {
  const [found, admin] = await Promise.all([find(props), isAdmin()]);
  if (!found) notFound();
  const { category, posts, at, post } = found;
  const newer = posts[at - 1];
  const older = posts[at + 1];

  return (
    <article className="page read">
      <Link className="back" href={category.href}>
        ← Back to {category.label}
      </Link>

      <div className="rule-row">
        <span>
          {category.label} — {pad(at + 1)} / {pad(posts.length)}
        </span>
        <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
      </div>
      <h1 className="read-title">{post.title}</h1>

      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="read-image" src={post.image} alt="" />
      )}
      {post.body && (
        <p className={category.key === "prompt" ? "post-body mono" : "post-body"}>
          <Body text={post.body} />
        </p>
      )}

      <div className="read-actions">
        {post.link && (
          <a className="btn solid" href={post.link} target="_blank" rel="noopener noreferrer">
            바로가기 ↗
          </a>
        )}
        {category.key === "prompt" && post.body && <CopyButton text={post.body} />}
        {admin && <PostActions category={category} post={post} />}
      </div>

      <div className="pager">
        {newer ? (
          <Link href={`${category.href}/${newer.id}`}>
            <span>← Newer</span>
            <b>{newer.title}</b>
          </Link>
        ) : (
          <span />
        )}
        {older ? (
          <Link href={`${category.href}/${older.id}`}>
            <span>Older →</span>
            <b>{older.title}</b>
          </Link>
        ) : (
          <span />
        )}
      </div>
    </article>
  );
}
