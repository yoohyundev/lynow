"use client";

import { useEffect, useState } from "react";

export default function Headline({ text }: { text: string }) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    const chars = Array.from(text);
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = instant ? chars.length - 1 : 0;
    let timer = setTimeout(function tick() {
      i += 1;
      setShown(chars.slice(0, i).join(""));
      if (i < chars.length) timer = setTimeout(tick, 62);
    }, instant ? 0 : 300);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <h1 className="headline" aria-label={text}>
      <span aria-hidden="true">
        {shown}
        <span className="caret" />
      </span>
    </h1>
  );
}
