"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Category, Post } from "@/lib/site";

const EMPTY = { title: "", body: "", image: "", link: "" };
type Draft = typeof EMPTY & { id?: string };

async function call(url: string, init: RequestInit) {
  try {
    const res = await fetch(url, init);
    const json = await res.json().catch(() => ({}));
    return res.ok ? { ok: true as const, json } : { ok: false as const, message: (json.message as string) || "요청을 처리하지 못했습니다." };
  } catch {
    return { ok: false as const, message: "연결에 문제가 있습니다. 다시 시도해 주세요." };
  }
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** Shows text as written, turning web addresses into links. */
function Body({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s<>"']+)/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer">
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="btn small"
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {}
      }}
    >
      {done ? "복사됨" : "복사"}
    </button>
  );
}

export default function Board({ category, title, posts, admin }: { category: Category; title: string; posts: Post[]; admin: boolean }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (draft && !d.open) d.showModal();
    if (!draft && d.open) d.close();
  }, [draft]);

  function open(next: Draft) {
    setError("");
    setDraft(next);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError("");
    const { id, ...fields } = draft;
    const res = id
      ? await call(`/api/posts/${id}`, json("PUT", fields))
      : await call("/api/posts", json("POST", { ...fields, category }));
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setDraft(null);
    router.refresh();
  }

  async function remove(post: Post) {
    if (!confirm(`"${post.title}" 글을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    const res = await call(`/api/posts/${post.id}`, { method: "DELETE" });
    if (!res.ok) return alert(res.message);
    router.refresh();
  }

  async function upload(file: File | undefined) {
    if (!file || !draft) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    const res = await call("/api/upload", { method: "POST", body: form });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setDraft((d) => (d ? { ...d, image: res.json.url as string } : d));
  }

  return (
    <section className="page">
      <div className="page-head">
        <h1 className="title">{title}</h1>
        {admin && (
          <button className="btn solid" type="button" onClick={() => open({ ...EMPTY })}>
            글쓰기
          </button>
        )}
      </div>

      {posts.length === 0 ? (
        <p className="empty">아직 등록된 글이 없습니다.</p>
      ) : (
        <ul className={`posts ${category}`}>
          {posts.map((post) => (
            <li key={post.id} className="card post">
              {post.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="post-image" src={post.image} alt="" loading="lazy" />
              )}
              <div className="post-main">
                <div className="post-top">
                  <h2>{post.title}</h2>
                  {category === "prompt" && post.body && <CopyButton text={post.body} />}
                </div>
                {post.body && (
                  <p className={category === "prompt" ? "post-body mono" : "post-body"}>
                    <Body text={post.body} />
                  </p>
                )}
                <div className="post-foot">
                  <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
                  {post.link && (
                    <a className="more" href={post.link} target="_blank" rel="noopener noreferrer">
                      바로가기 →
                    </a>
                  )}
                  {admin && (
                    <span className="post-admin">
                      <button className="btn small" type="button" onClick={() => open({ id: post.id, title: post.title, body: post.body, image: post.image, link: post.link })}>
                        수정
                      </button>
                      <button className="btn small" type="button" onClick={() => remove(post)}>
                        삭제
                      </button>
                    </span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {admin && (
        <dialog ref={dialog} className="editor" onClose={() => setDraft(null)}>
          {draft && (
            <form className="form" onSubmit={save}>
              <h2>{draft.id ? "글 수정" : `${title} 글쓰기`}</h2>
              <label>
                <span>제목</span>
                <input value={draft.title} maxLength={120} required autoFocus onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </label>
              <label>
                <span>내용</span>
                <textarea value={draft.body} rows={9} maxLength={20000} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
              </label>
              <label>
                <span>이미지 (4MB 이하)</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
              </label>
              {draft.image && (
                <div className="preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={draft.image} alt="첨부한 이미지" />
                  <button className="btn small" type="button" onClick={() => setDraft({ ...draft, image: "" })}>
                    이미지 빼기
                  </button>
                </div>
              )}
              <label>
                <span>연결할 주소 (선택)</span>
                <input type="text" inputMode="url" placeholder="https://" value={draft.link} maxLength={500} onChange={(e) => setDraft({ ...draft, link: e.target.value })} />
              </label>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <div className="actions">
                <button className="btn" type="button" onClick={() => setDraft(null)}>
                  취소
                </button>
                <button className="btn solid" type="submit" disabled={busy}>
                  {busy ? "처리 중…" : "저장"}
                </button>
              </div>
            </form>
          )}
        </dialog>
      )}
    </section>
  );
}
