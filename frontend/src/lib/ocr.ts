export type Line = { text: string; x: number; y: number; w: number; h: number };

export async function detectText(image: HTMLCanvasElement): Promise<Line[]> {
  const { createWorker } = await import("tesseract.js");
  const base = `${window.location.origin}/tesseract`;
  const worker = await createWorker("eng+hin", 1, { workerPath: `${base}/worker.min.js`, corePath: base, langPath: base });
  try {
    const { data } = await worker.recognize(image);
    return data.lines.filter((l) => l.confidence > 40 && l.text.trim())
      .map(({ text, bbox: b }) => ({ text: text.trim(), x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }));
  } finally { await worker.terminate(); }
}

/** Rebuilds the background under a line from the pixels around it, and reports the text colour. */
export function eraseLine(image: HTMLCanvasElement, line: Line) {
  const out = document.createElement("canvas");
  out.width = image.width; out.height = image.height;
  const c = out.getContext("2d")!;
  c.drawImage(image, 0, 0);
  const pad = Math.max(3, Math.round(line.h * 0.18));
  const x0 = Math.max(0, line.x - pad), y0 = Math.max(0, line.y - pad);
  const w = Math.min(image.width, line.x + line.w + pad) - x0, h = Math.min(image.height, line.y + line.h + pad) - y0;
  const data = c.getImageData(x0, y0, w, h), d = data.data, src = d.slice();
  const at = (x: number, y: number, k: number) => src[(y * w + x) * 4 + k];
  const mean = [0, 1, 2].map((k) => { let s = 0; for (let x = 0; x < w; x++) s += at(x, 0, k) + at(x, h - 1, k); return s / (2 * w); });
  const far = (i: number) => Math.hypot(src[i] - mean[0], src[i + 1] - mean[1], src[i + 2] - mean[2]);
  let max = 0;
  for (let i = 0; i < src.length; i += 4) max = Math.max(max, far(i));
  const ink = [0, 0, 0]; let n = 0;
  for (let i = 0; i < src.length; i += 4) if (far(i) > max * 0.7) { ink[0] += src[i]; ink[1] += src[i + 1]; ink[2] += src[i + 2]; n++; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const wx = x / (w - 1), wy = y / (h - 1), nearX = 1 / Math.min(x, w - 1 - x), nearY = 1 / Math.min(y, h - 1 - y);
    for (let k = 0; k < 3; k++) {
      const across = at(0, y, k) * (1 - wx) + at(w - 1, y, k) * wx, down = at(x, 0, k) * (1 - wy) + at(x, h - 1, k) * wy;
      d[(y * w + x) * 4 + k] = (across * nearX + down * nearY) / (nearX + nearY);
    }
  }
  c.putImageData(data, x0, y0);
  const colour = "#" + ink.map((v) => Math.round(v / (n || 1)).toString(16).padStart(2, "0")).join("");
  return { img: out, colour };
}
