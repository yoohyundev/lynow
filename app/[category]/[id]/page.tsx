import Link from "next/link";
import { notFound } from "next/navigation";
import PostActions, { CopyButton } from "@/components/PostActions";
import { isAdmin } from "@/lib/auth";
import { findCategory, formatDate, groupLabel, type Post } from "@/lib/site";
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
  if (!found) return {};
  const { post } = found;
  return { title: post.title, description: post.summary || post.body.slice(0, 120) || undefined };
}

/** Shows text as written, turning web addresses into links. */
function Linked({ text }: { text: string }) {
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

type Block = { list: boolean; lines: string[] };

/** Paragraphs, and "- " lines as a numbered list. */
function Blocks({ lines }: { lines: string[] }) {
  const blocks: Block[] = [];
  let open: Block | null = null;
  for (const line of lines) {
    if (!line.trim()) {
      open = null;
      continue;
    }
    const list = /^\s*[-*]\s+/.test(line);
    if (!open || open.list !== list) blocks.push((open = { list, lines: [] }));
    open.lines.push(list ? line.replace(/^\s*[-*]\s+/, "") : line);
  }
  return blocks.map((b, i) =>
    b.list ? (
      <ol className="feat" key={i}>
        {b.lines.map((l, j) => (
          <li key={j}>
            <span>
              <Linked text={l} />
            </span>
          </li>
        ))}
      </ol>
    ) : (
      <p key={i}>
        <Linked text={b.lines.join("\n")} />
      </p>
    ),
  );
}

/** The body, cut into numbered sections wherever a line starts with "## ". */
function Body({ text }: { text: string }) {
  const sections: { title: string; lines: string[] }[] = [{ title: "", lines: [] }];
  for (const line of text.split("\n")) {
    const head = /^##\s+(.+)$/.exec(line);
    if (head) sections.push({ title: head[1].trim(), lines: [] });
    else sections[sections.length - 1].lines.push(line);
  }
  if (sections.length === 1) {
    return (
      <div className="prose solo">
        <Blocks lines={sections[0].lines} />
      </div>
    );
  }
  return sections
    .filter((s) => s.title || s.lines.some((l) => l.trim()))
    .map((s, i) => (
      <section className="sec" key={i}>
        <h2>
          <b>{pad(i + 1)}</b>
          {s.title || "개요"}
        </h2>
        <div className="prose ru">
          <Blocks lines={s.lines} />
        </div>
      </section>
    ));
}

const pad = (n: number) => String(n).padStart(2, "0");

function Step({ post, label, href }: { post: Post | undefined; label: string; href: string }) {
  if (!post) return <span />;
  return (
    <Link href={`${href}/${post.id}`}>
      <small>{label}</small>
      <strong>{post.title}</strong>
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.image} alt="" loading="lazy" />
      )}
    </Link>
  );
}

export default async function Page(props: Props) {
  const [found, admin] = await Promise.all([find(props), isAdmin()]);
  if (!found) notFound();
  const { category, posts, at, post } = found;
  const group = groupLabel(category.key, post.group);
  const prompt = category.key === "prompt";
  const meta = [
    ["Category", group || category.label],
    ["Platform", post.platform],
    ["Released", formatDate(post.createdAt)],
    ["Status", post.status],
  ].filter(([, v]) => v);

  return (
    <article className="page read">
      <Link className="back" href={category.href}>
        ← All {category.label}
      </Link>

      <div className="rule-row">
        <span>
          ({pad(at + 1)} / {pad(posts.length)})
        </span>
        <span>{group || category.label}</span>
      </div>
      <h1 className="read-title">{post.title}</h1>
      {post.summary && <p className="lead">{post.summary}</p>}

      <dl className="meta">
        {meta.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {(post.link || admin || (prompt && post.body)) && (
        <div className="read-actions">
          {post.link && (
            <a className="btn solid" href={post.link} target="_blank" rel="noopener noreferrer">
              바로가기 ↗
            </a>
          )}
          {prompt && post.body && <CopyButton text={post.body} />}
          {admin && <PostActions category={category} post={post} />}
        </div>
      )}

      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="read-image" src={post.image} alt="" />
      )}
      {post.body && (prompt ? <p className="post-body mono">{post.body}</p> : <Body text={post.body} />)}

      <div className="pager">
        <Step post={posts[at - 1]} label="← Previous" href={category.href} />
        <Step post={posts[at + 1]} label="Next →" href={category.href} />
      </div>
    </article>
  );
}
