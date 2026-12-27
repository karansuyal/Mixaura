export type Kind = "text" | "rect" | "ellipse" | "triangle" | "line" | "image" | "star" | "hexagon" | "arrow";
export type El = { id: string; kind: Kind; x: number; y: number; w: number; h: number; rot: number; fill: string; opacity: number; text?: string; size?: number; bold?: boolean; align?: "left" | "center" | "right"; src?: string; locked?: boolean; hidden?: boolean; p?: number; group?: string; fill2?: string; stroke?: string; shadow?: boolean; font?: string; spacing?: number; leading?: number };
export type Doc = { v: 1; name: string; w: number; h: number; bg: string; template?: string; pages?: number; els: El[] };
export type History = { past: Doc[]; now: Doc; future: Doc[] };

export const uid = () => Math.random().toString(36).slice(2, 10);
export const commit = (s: History, now: Doc): History => ({ past: [...s.past, s.now].slice(-60), now, future: [] });
export const undo = (s: History): History => s.past.length ? { past: s.past.slice(0, -1), now: s.past[s.past.length - 1], future: [s.now, ...s.future] } : s;
export const redo = (s: History): History => s.future.length ? { past: [...s.past, s.now], now: s.future[0], future: s.future.slice(1) } : s;

/** Point in an element's own unrotated frame, measured from its centre. */
export function local(e: El, x: number, y: number) {
  const a = (-e.rot * Math.PI) / 180, dx = x - e.x, dy = y - e.y;
  return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
}
export const hit = (d: Doc, x: number, y: number) => [...d.els].reverse().find((e) => {
  const p = local(e, x, y);
  return !e.hidden && !e.locked && Math.abs(p.x) <= e.w / 2 && Math.abs(p.y) <= e.h / 2;
});
export const snap = (v: number, targets: number[], tolerance: number) => targets.find((t) => Math.abs(t - v) <= tolerance) ?? v;
export function reorder(els: El[], id: string, step: number) {
  const i = els.findIndex((e) => e.id === id), j = i + step;
  if (i < 0 || j < 0 || j >= els.length) return els;
  const next = [...els];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
const MARK = "\nMIXAURA1:";
export const pack = (image: Blob, d: Doc) => new Blob([image, MARK, JSON.stringify(d)], { type: image.type });
export function parseDoc(json: string): Doc {
  const d = JSON.parse(json);
  const num = (...n: unknown[]) => n.every(Number.isFinite);
  if (d?.v !== 1 || !num(d.w, d.h) || d.w < 1 || d.w > 4096 || d.h < 1 || d.h > 4096 || !num(d.pages ?? 1) || (d.pages ?? 1) > 20 || !Array.isArray(d.els) || !d.els.every((e: El) => num(e.x, e.y, e.w, e.h, e.rot, e.opacity) && (!e.src || e.src.startsWith("data:image/")))) throw new Error("This design file is damaged.");
  return d;
}
export async function unpack(file: Blob) {
  const s = await file.text(), i = s.lastIndexOf(MARK);
  if (i < 0) throw new Error("This project is a flat image with no editable layers.");
  return parseDoc(s.slice(i + MARK.length));
}
