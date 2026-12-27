import { useRef } from "react";

export default function SignaturePad({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), down = useRef(false);
  const point = (e: React.PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 120 / r.height] as const; };
  return (
    <div>
      <p className="text-sm font-medium">Signature (draw below)</p>
      <canvas ref={ref} width={300} height={120} aria-label="Draw your signature" className="mt-1 w-full touch-none rounded-[8px] border border-border bg-white"
        onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); const c = ref.current!.getContext("2d")!; c.lineWidth = 2.5; c.lineCap = "round"; c.strokeStyle = "#14146e"; c.beginPath(); c.moveTo(...point(e)); }}
        onPointerMove={(e) => { if (!down.current) return; const c = ref.current!.getContext("2d")!; c.lineTo(...point(e)); c.stroke(); }}
        onPointerUp={() => { down.current = false; onChange(ref.current!.toDataURL("image/png")); }} />
      {value && <button className="text-sm font-semibold text-link" onClick={() => { ref.current!.getContext("2d")!.clearRect(0, 0, 300, 120); onChange(""); }}>Clear signature</button>}
    </div>
  );
}
