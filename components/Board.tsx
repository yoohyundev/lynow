"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate, type CategoryInfo, type Post } from "@/lib/site";
import PostEditor, { EMPTY_DRAFT } from "./PostEditor";

const pad = (n: number, width: number) => String(n).padStart(width, "0");

/** A category page: big title, search, and every post as a link to its own page. */
export default function Board({ category, posts, admin, siteName }: { category: CategoryInfo; posts: Post[]; admin: boolean; siteName: string }) {
  const [query, setQuery] = useState("");
  const [writing, setWriting] = useState(false);

  const q = query.trim().toLowerCase();
  const shown = q ? posts.filter((p) => (p.title + "\n" + p.body).toLowerCase().includes(q)) : posts;
  const width = Math.max(2, String(posts.length).length);
  const tiles = category.key === "works";

  return (
    <section className="page board">
      <Link className="back" href="/">
        ← Back to home
      </Link>

      <div className="rule-row">
        <span>{category.kicker}</span>
        <span>{pad(posts.length, 2)} posts</span>
      </div>
      <div className="board-head">
        <h1 className="mega">{category.label}.</h1>
        {admin && (
          <button className="btn solid" type="button" onClick={() => setWriting(true)}>
            글쓰기
          </button>
        )}
      </div>
      <p className="lead">{category.lead}</p>

      {posts.length === 0 ? (
        <p className="empty">아직 등록된 글이 없습니다.</p>
      ) : (
        <>
          <label className="search">
            <span>Search</span>
            <input type="search" value={query} placeholder="제목이나 내용으로 검색하세요" onChange={(e) => setQuery(e.target.value)} />
          </label>
          <p className="count" aria-live="polite">
            {pad(shown.length, width)} / {pad(posts.length, width)} posts
          </p>

          {shown.length === 0 ? (
            <p className="empty">검색 결과가 없습니다.</p>
          ) : tiles ? (
            <ul className="tiles">
              {shown.map((post) => {
                const no = posts.indexOf(post) + 1;
                return (
                  <li key={post.id}>
                    <Link className="tile" href={`${category.href}/${post.id}`}>
                      <span className="thumb">
                        {post.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={post.image} alt="" loading="lazy" />
                        ) : (
                          <span className="thumb-blank" aria-hidden="true">
                            <small>
                              {siteName} — {pad(no, width)}/{pad(posts.length, width)}
                            </small>
                            <b>{post.title}</b>
                          </span>
                        )}
                      </span>
                      <span className="tile-meta">
                        {category.label} • {formatDate(post.createdAt)}
                      </span>
                      <h2>{post.title}</h2>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="index">
              {shown.map((post) => (
                <li key={post.id}>
                  <Link className="entry" href={`${category.href}/${post.id}`}>
                    <span className="entry-top">
                      <span>
                        {pad(posts.indexOf(post) + 1, width + 1)} / {pad(posts.length, width + 1)}
                      </span>
                      <span>{category.label}</span>
                    </span>
                    <h2>{post.title}</h2>
                    {post.body && <p>{post.body.slice(0, 160)}</p>}
                    <span className="entry-foot">
                      <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
                      <span aria-hidden="true">↗</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {writing && <PostEditor category={category.key} label={category.label} initial={EMPTY_DRAFT} onClose={() => setWriting(false)} />}
    </section>
  );
}
