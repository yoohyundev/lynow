"use client";

import { useEffect, useRef } from "react";

/** Background that reacts to the pointer: a dot field, a line grid, or nothing. */
export default function Field({ mode }: { mode: "dots" | "grid" | "none" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || mode === "none") return;

    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const grid = mode === "grid";
    let w = 0;
    let h = 0;
    let gap = 34;
    let frame = 0;
    let dots: { x: number; y: number }[] = [];
    const p = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: false };
    const waves: { x: number; y: number; t: number }[] = [];
    const ink = () => (root.dataset.theme === "dark" ? "160,172,255" : "76,92,230");

    function draw(now: number) {
      const fg = ink();
      ctx!.clearRect(0, 0, w, h);
      p.x += (p.tx - p.x) * 0.14;
      p.y += (p.ty - p.y) * 0.14;
      const R = Math.min(260, Math.max(150, w * 0.2));
      for (let i = waves.length - 1; i >= 0; i--) if (now - waves[i].t > 1800) waves.splice(i, 1);

      if (grid && dots.length) {
        ctx!.strokeStyle = `rgba(${fg},.07)`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        for (let x = dots[0].x; x <= w; x += gap) {
          ctx!.moveTo(x + 0.5, 0);
          ctx!.lineTo(x + 0.5, h);
        }
        for (let y = dots[0].y; y <= h; y += gap) {
          ctx!.moveTo(0, y + 0.5);
          ctx!.lineTo(w, y + 0.5);
        }
        ctx!.stroke();
      }

      for (const d of dots) {
        const dx = d.x - p.x;
        const dy = d.y - p.y;
        const dist = Math.hypot(dx, dy);
        let k = p.on && dist < R ? 1 - dist / R : 0;
        k = k * k * (3 - 2 * k);
        let push = 0;
        for (const wv of waves) {
          const age = (now - wv.t) / 1800;
          const front = age * Math.max(w, h) * 1.1;
          const band = 1 - Math.min(1, Math.abs(Math.hypot(d.x - wv.x, d.y - wv.y) - front) / 70);
          if (band > 0) push = Math.max(push, band * (1 - age));
        }
        const amt = Math.min(1, k + push);
        if (grid && amt < 0.02) continue;
        const base = grid ? 0 : 0.13;
        const shift = grid ? 0 : k * 10;
        ctx!.fillStyle = `rgba(${fg},${base + amt * (1 - base)})`;
        ctx!.beginPath();
        ctx!.arc(
          d.x + (dist ? dx / dist : 0) * shift,
          d.y + (dist ? dy / dist : 0) * shift,
          (grid ? 0 : 1) + amt * 3.4,
          0,
          6.2832,
        );
        ctx!.fill();
      }
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      gap = w < 640 ? 26 : 34;
      const cols = Math.ceil(w / gap) + 1;
      const rows = Math.ceil(h / gap) + 1;
      const ox = (w - (cols - 1) * gap) / 2;
      const oy = (h - (rows - 1) * gap) / 2;
      dots = [];
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) dots.push({ x: ox + c * gap, y: oy + r * gap });
      if (reduce) draw(0);
    }

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      if (!p.on) {
        p.x = e.clientX;
        p.y = e.clientY;
      }
      p.tx = e.clientX;
      p.ty = e.clientY;
      p.on = true;
    };
    const leave = () => {
      p.on = false;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") p.on = false;
    };
    const down = (e: PointerEvent) => {
      if (!reduce) waves.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    };
    const themed = new MutationObserver(() => {
      if (reduce) draw(0);
    });

    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, { passive: true });
    addEventListener("pointerup", up);
    document.addEventListener("mouseleave", leave);
    addEventListener("resize", resize);
    themed.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    resize();
    if (!reduce) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      document.removeEventListener("mouseleave", leave);
      removeEventListener("resize", resize);
      themed.disconnect();
    };
  }, [mode]);

  if (mode === "none") return null;
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
