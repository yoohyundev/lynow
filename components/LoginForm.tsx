"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm({ ready }: { ready: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: data.get("id"), password: data.get("password") }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.message || "로그인하지 못했습니다.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("연결에 문제가 있습니다. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page narrow">
      <h1 className="title">관리자 로그인</h1>
      {!ready && (
        <p className="error" role="alert">
          저장소가 아직 연결되지 않아 로그인할 수 없습니다.
        </p>
      )}
      <form className="card form" onSubmit={submit}>
        <label>
          <span>아이디</span>
          <input name="id" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus />
        </label>
        <label>
          <span>비밀번호</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn solid" type="submit" disabled={busy}>
          {busy ? "확인 중…" : "로그인"}
        </button>
      </form>
    </section>
  );
}
