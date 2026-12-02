"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CategoryInfo, Post } from "@/lib/site";
import PostEditor, { call } from "./PostEditor";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="btn"
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {}
      }}
    >
      {done ? "복사됨" : "내용 복사"}
    </button>
  );
}

/** Edit and delete, shown to the admin on a post's own page. */
export default function PostActions({ category, post }: { category: CategoryInfo; post: Post }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  async function remove() {
    if (!confirm(`"${post.title}" 글을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    const res = await call(`/api/posts/${post.id}`, { method: "DELETE" });
    if (!res.ok) return alert(res.message);
    router.push(category.href);
    router.refresh();
  }

  return (
    <span className="post-admin">
      <button className="btn small" type="button" onClick={() => setEditing(true)}>
        수정
      </button>
      <button className="btn small" type="button" onClick={remove}>
        삭제
      </button>
      {editing && (
        <PostEditor
          category={category}
          initial={{ id: post.id, title: post.title, body: post.body, group: post.group, summary: post.summary, platform: post.platform, status: post.status, image: post.image, link: post.link }}
          onClose={() => setEditing(false)}
        />
      )}
    </span>
  );
}
