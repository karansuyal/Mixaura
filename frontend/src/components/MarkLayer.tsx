import { useState } from "react";

export type Mark = { type: string; points: number[][]; color: string; size: number; text?: string; image?: string };
type Props = { w: number; h: number; zoom: number; tool: string; marks: Mark[]; draft: Omit<Mark, "points" | "type">; onChange: (m: Mark[]) => void };

export default function MarkLayer({ w, h, zoom, tool, marks, draft, onChange }: Props) {
  const [live, setLive] = useState<Mark | null>(null);
  const at = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };

  function shape(m: Mark, i: number) {
    const p = m.points.map(([x, y]) => [x * w, y * h]), [a, b = a] = p;
    const box = { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), width: Math.abs(a[0] - b[0]), height: Math.abs(a[1] - b[1]) };
    const erase = tool === "erase" ? { onPointerDown: () => onChange(marks.filter((_, n) => n !== i)), style: { cursor: "pointer" }, pointerEvents: "all" } : {};
    const line = { fill: "none", stroke: m.color, strokeWidth: 2 };
    return (
      <g key={i} {...erase}>
        {m.type === "highlight" && <rect {...box} fill={m.color} opacity={0.35} />}
        {m.type === "rect" && <rect {...box} {...line} />}
        {m.type === "ellipse" && <ellipse cx={box.x + box.width / 2} cy={box.y + box.height / 2} rx={box.width / 2} ry={box.height / 2} {...line} />}
        {m.type === "line" && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...line} />}
        {m.type === "draw" && <polyline points={p.join(" ")} {...line} strokeLinecap="round" />}
        {m.type === "text" && <text x={a[0]} y={a[1]} fill={m.color} fontSize={m.size} fontFamily="Helvetica, Arial, sans-serif">{m.text}</text>}
        {m.type === "image" && <image {...box} href={m.image} preserveAspectRatio="xMidYMid meet" />}
      </g>
    );
  }

  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-label="Page edits" className={`absolute inset-0 ${tool && tool !== "erase" ? "cursor-crosshair touch-none" : ""}`} width={w * zoom} height={h * zoom}
      onPointerDown={(e) => {
        if (!tool || tool === "erase") return;
        if ((tool === "text" && !draft.text?.trim()) || (tool === "image" && !draft.image)) return;
        if (tool === "text") return onChange([...marks, { ...draft, type: tool, points: [at(e)], image: undefined }]);
        e.currentTarget.setPointerCapture(e.pointerId);
        setLive({ ...draft, type: tool, points: [at(e), at(e)], text: undefined, image: tool === "image" ? draft.image : undefined });
      }}
      onPointerMove={(e) => { if (live) setLive({ ...live, points: tool === "draw" ? [...live.points, at(e)].slice(0, 1000) : [live.points[0], at(e)] }); }}
      onPointerUp={() => { if (!live) return; const [a, b] = [live.points[0], live.points[live.points.length - 1]]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.005 || live.points.length > 3) onChange([...marks, live]); setLive(null); }}>
      {marks.map(shape)}{live && shape(live, -1)}
    </svg>
  );
}
