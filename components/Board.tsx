"use client";

import Link from "next/link";
import { useState } from "react";
import type { CategoryInfo, Group, Post } from "@/lib/site";
import { Entry, GroupHead, Tile } from "./Cards";
import PostEditor, { EMPTY_DRAFT } from "./PostEditor";

const pad = (n: number, width: number) => String(n).padStart(width, "0");
const ETC = "etc";

/** A category page: big title, search, group filter, and every post as a link to its own page. */
export default function Board({
  category,
  posts,
  admin,
  siteName,
  initialGroup,
}: {
  category: CategoryInfo;
  posts: Post[];
  admin: boolean;
  siteName: string;
  initialGroup: string;
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(initialGroup);
  const [writing, setWriting] = useState(false);

  const groups: readonly Group[] = category.groups;
  const known = (p: Post) => groups.some((g) => g.key === p.group);
  const inGroup = (key: string) => posts.filter((p) => (key === ETC ? !known(p) : p.group === key));
  const loose = inGroup(ETC).length;
  // Chips: every group, plus "Etc" only when some posts are filed and some are not.
  const chips = [...groups, ...(loose && loose < posts.length ? [{ key: ETC, label: "Etc" }] : [])];

  const q = query.trim().toLowerCase();
  const picked = group ? inGroup(group) : posts;
  const shown = q ? picked.filter((p) => (p.title + "\n" + p.summary + "\n" + p.body).toLowerCase().includes(q)) : picked;
  const width = Math.max(2, String(posts.length).length);
  const tiles = category.key === "works";
  const note = (p: Post) => `${siteName} — ${pad(posts.indexOf(p) + 1, width)}/${pad(posts.length, width)}`;
  const sections = tiles && !q && !group ? chips.map((g) => ({ ...g, posts: inGroup(g.key) })).filter((g) => g.posts.length) : [];

  return (
    <section className="page board">
      <Link className="back" href="/">
        ← Back to home
      </Link>

      <div className="rule-row">
        <span>{category.kicker}</span>
        <span>
          {pad(posts.length, 2)} posts / {pad(groups.length, 2)} groups
        </span>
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

      <label className="search">
        <span>Search</span>
        <input type="search" value={query} placeholder="제목이나 내용으로 검색하세요" onChange={(e) => setQuery(e.target.value)} />
      </label>
      <div className="chips" role="group" aria-label="분류">
        {[{ key: "", label: "All" }, ...chips].map((g) => (
          <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(g.key)}>
            {g.label}
            <sup>{g.key ? inGroup(g.key).length : posts.length}</sup>
          </button>
        ))}
      </div>
      <p className="count" aria-live="polite">
        {pad(shown.length, width)} / {pad(posts.length, width)} posts
      </p>

      {shown.length === 0 ? (
        <p className="empty">{posts.length === 0 ? "아직 등록된 글이 없습니다." : q ? "검색 결과가 없습니다." : "이 분류에는 아직 글이 없습니다."}</p>
      ) : sections.length > 1 || (sections.length === 1 && sections[0].key !== ETC) ? (
        sections.map((g) => (
          <div className="g" key={g.key}>
            <GroupHead label={g.label} count={g.posts.length} />
            <div className="tiles">
              {g.posts.map((p) => (
                <Tile key={p.id} post={p} note={note(p)} />
              ))}
            </div>
          </div>
        ))
      ) : tiles ? (
        <div className="tiles">
          {shown.map((p) => (
            <Tile key={p.id} post={p} note={note(p)} />
          ))}
        </div>
      ) : (
        <div className="index">
          {shown.map((p) => (
            <Entry key={p.id} post={p} no={`${pad(posts.indexOf(p) + 1, width + 1)} / ${pad(posts.length, width + 1)}`} />
          ))}
        </div>
      )}

      {writing && <PostEditor category={category} initial={{ ...EMPTY_DRAFT, group: group === ETC ? "" : group }} onClose={() => setWriting(false)} />}
    </section>
  );
}
