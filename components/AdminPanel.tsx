"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, SNS, type Design, type Site } from "@/lib/site";

type Props = { sns: Site["sns"]; design: Design; counts: Record<string, number>; canSave: boolean };

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div>
        {options.map(([v, text]) => (
          <label key={v} className={v === value ? "on" : ""}>
            <input type="radio" name={label} checked={v === value} onChange={() => onChange(v)} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function AdminPanel({ sns: initialSns, design: initialDesign, counts, canSave }: Props) {
  const router = useRouter();
  const [sns, setSns] = useState(initialSns);
  const [design, setDesign] = useState(initialDesign);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ part: string; ok: boolean; text: string } | null>(null);

  async function save(part: "sns" | "design") {
    setBusy(part);
    setNote(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(part === "sns" ? { sns } : { design }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNote({ part, ok: false, text: json.message || "저장하지 못했습니다." });
        return;
      }
      if (part === "design") {
        try {
          localStorage.removeItem("theme");
        } catch {}
        document.documentElement.dataset.theme = design.theme;
      }
      setNote({ part, ok: true, text: "저장했습니다." });
      router.refresh();
    } catch {
      setNote({ part, ok: false, text: "연결에 문제가 있습니다. 다시 시도해 주세요." });
    } finally {
      setBusy("");
    }
  }

  const set = <K extends keyof Design>(key: K, value: Design[K]) => setDesign((d) => ({ ...d, [key]: value }));
  const status = (part: string) =>
    note?.part === part && (
      <p className={note.ok ? "saved" : "error"} role="status">
        {note.text}
      </p>
    );

  return (
    <section className="page narrow wide">
      <h1 className="title">관리</h1>

      {!canSave && (
        <p className="error" role="alert">
          저장소가 아직 연결되지 않아 변경 내용을 저장할 수 없습니다.
        </p>
      )}

      <div className="card form">
        <h2>글 관리</h2>
        <p className="help">각 페이지에서 글쓰기, 수정, 삭제를 할 수 있습니다.</p>
        <div className="shortcuts">
          {CATEGORIES.map((c) => (
            <Link key={c.key} className="btn" href={c.href}>
              {c.label} <small>{counts[c.key] ?? 0}</small>
            </Link>
          ))}
        </div>
      </div>

      <form
        className="card form"
        onSubmit={(e) => {
          e.preventDefault();
          save("sns");
        }}
      >
        <h2>SNS 링크</h2>
        <p className="help">주소를 넣은 SNS만 하단 아이콘이 눌립니다. 비워 두면 흐리게 표시됩니다.</p>
        {SNS.map((s) => (
          <label key={s.key}>
            <span>{s.label}</span>
            <input type="text" inputMode="url" placeholder="https://" maxLength={500} value={sns[s.key]} onChange={(e) => setSns({ ...sns, [s.key]: e.target.value })} />
          </label>
        ))}
        {status("sns")}
        <button className="btn solid" type="submit" disabled={busy === "sns"}>
          {busy === "sns" ? "저장 중…" : "SNS 링크 저장"}
        </button>
      </form>

      <form
        className="card form"
        onSubmit={(e) => {
          e.preventDefault();
          save("design");
        }}
      >
        <h2>디자인 · 문구</h2>
        <label>
          <span>메인 문구</span>
          <input maxLength={80} required value={design.headline} onChange={(e) => set("headline", e.target.value)} />
        </label>
        <label>
          <span>메인 문구 위 작은 글씨</span>
          <input maxLength={60} value={design.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} />
        </label>
        <label>
          <span>사이트 이름 (왼쪽 위)</span>
          <input maxLength={30} required value={design.siteName} onChange={(e) => set("siteName", e.target.value)} />
        </label>
        <label>
          <span>하단 문구</span>
          <input maxLength={80} value={design.footer} onChange={(e) => set("footer", e.target.value)} />
        </label>
        <Choice label="기본 색상" value={design.theme} onChange={(v) => set("theme", v)} options={[["light", "화이트"], ["dark", "블랙"]]} />
        <Choice label="배경" value={design.background} onChange={(v) => set("background", v)} options={[["dots", "점"], ["grid", "격자"], ["none", "없음"]]} />
        <Choice label="글꼴" value={design.font} onChange={(v) => set("font", v)} options={[["sans", "고딕"], ["serif", "명조"]]} />
        <Choice label="메인 문구 크기" value={design.headlineSize} onChange={(v) => set("headlineSize", v)} options={[["s", "작게"], ["m", "보통"], ["l", "크게"]]} />
        {status("design")}
        <button className="btn solid" type="submit" disabled={busy === "design"}>
          {busy === "design" ? "저장 중…" : "디자인 저장"}
        </button>
      </form>
    </section>
  );
}
