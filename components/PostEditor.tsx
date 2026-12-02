"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CategoryInfo } from "@/lib/site";

export type Draft = { id?: string; title: string; body: string; group: string; summary: string; platform: string; status: string; image: string; link: string };
export const EMPTY_DRAFT: Draft = { title: "", body: "", group: "", summary: "", platform: "", status: "", image: "", link: "" };

export async function call(url: string, init: RequestInit) {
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

/** The write/edit window. Render it only while it should be open. */
export default function PostEditor({ category, initial, onClose }: { category: CategoryInfo; initial: Draft; onClose: () => void }) {
  const label = category.label;
  const works = category.key === "works";
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Draft>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { id, ...fields } = draft;
    const res = id
      ? await call(`/api/posts/${id}`, json("PUT", fields))
      : await call("/api/posts", json("POST", { ...fields, category: category.key }));
    setBusy(false);
    if (!res.ok) return setError(res.message);
    onClose();
    router.refresh();
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    const res = await call("/api/upload", { method: "POST", body: form });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setDraft((d) => ({ ...d, image: res.json.url as string }));
  }

  return (
    <dialog ref={dialog} className="editor" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <h2>{draft.id ? "글 수정" : `${label} 글쓰기`}</h2>
        <label>
          <span>제목</span>
          <input value={draft.title} maxLength={120} required autoFocus onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </label>
        <label>
          <span>분류</span>
          <select value={draft.group} onChange={(e) => setDraft({ ...draft, group: e.target.value })}>
            <option value="">분류 없음</option>
            {category.groups.map((g) => (
              <option key={g.key} value={g.key}>
                {g.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>한 줄 소개 (선택)</span>
          <input value={draft.summary} maxLength={200} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} />
        </label>
        {works && (
          <div className="pair">
            <label>
              <span>플랫폼 (선택)</span>
              <input value={draft.platform} maxLength={40} placeholder="Web, Android…" onChange={(e) => setDraft({ ...draft, platform: e.target.value })} />
            </label>
            <label>
              <span>상태 (선택)</span>
              <input value={draft.status} maxLength={40} placeholder="운영 중, 제작 중…" onChange={(e) => setDraft({ ...draft, status: e.target.value })} />
            </label>
          </div>
        )}
        <label>
          <span>내용</span>
          <textarea value={draft.body} rows={9} maxLength={20000} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
        </label>
        {category.key !== "prompt" && <p className="help">“## 제목” 줄은 번호가 붙은 구획이 되고, “- ”로 시작하는 줄은 번호 목록이 됩니다.</p>}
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
          <button className="btn" type="button" onClick={onClose}>
            취소
          </button>
          <button className="btn solid" type="submit" disabled={busy}>
            {busy ? "처리 중…" : "저장"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
