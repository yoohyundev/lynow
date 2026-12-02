import Link from "next/link";
import { findCategory, formatDate, groupLabel, type Post } from "@/lib/site";

/** What a post is filed under: its group if it has one, otherwise its category. */
export const filedUnder = (post: Post) => groupLabel(post.category, post.group) || findCategory(post.category)?.label || "";

/** A large picture tile for a work. `note` is the small line on tiles without a picture. */
export function Tile({ post, note }: { post: Post; note: string }) {
  return (
    <Link className="tile ru" href={`/${post.category}/${post.id}`}>
      <span className="thumb">
        {post.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image} alt="" loading="lazy" />
        ) : (
          <span className="thumb-blank" aria-hidden="true">
            <small>{note}</small>
            <b>{post.title}</b>
          </span>
        )}
        <span className="go" aria-hidden="true">
          ↗
        </span>
      </span>
      <span className="tile-meta">
        {filedUnder(post)} • {formatDate(post.createdAt)}
      </span>
      <h3>{post.title}</h3>
    </Link>
  );
}

/** A numbered text entry for prompts, guides and feedback. */
export function Entry({ post, no }: { post: Post; no: string }) {
  const text = post.summary || post.body.slice(0, 160);
  return (
    <Link className="entry ru" href={`/${post.category}/${post.id}`}>
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="entry-pic" src={post.image} alt="" loading="lazy" />
      )}
      <span className="entry-top">
        <span>{no}</span>
        <span>{filedUnder(post)}</span>
      </span>
      <h3>{post.title}</h3>
      {text && <p>{text}</p>}
      <span className="entry-foot">
        <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
        <span aria-hidden="true">↗</span>
      </span>
    </Link>
  );
}

/** A giant group name with how many posts it holds. */
export function GroupHead({ label, count, href }: { label: string; count: number; href?: string }) {
  return (
    <div className="g-head ru">
      <h2>{href ? <Link href={href}>{label}</Link> : label}</h2>
      <span className="g-count">
        {count}
        <i aria-hidden="true">↘</i>
      </span>
    </div>
  );
}
