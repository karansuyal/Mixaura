import type { ReactNode } from "react";
import { Bottle, Lake } from "./Scenes";

// Drawn previews of each studio. Sizes use cqw so they scale with the card.
const Window = ({ title, action, children }: { title: string; action: string; children: ReactNode }) => (
  <div className="flex size-full flex-col bg-[#120c33] text-[2.3cqw] font-bold text-white">
    <div className="flex items-center gap-[1cqw] border-b border-white/10 px-[2.5cqw] py-[1.8cqw]">
      {["#ff6f61", "#ffb327", "#3ee0ac"].map((c) => <i key={c} className="size-[1.6cqw] rounded-full" style={{ background: c }} />)}
      <span className="ml-[1.5cqw]">{title}</span>
      <span className="ml-auto rounded-[1cqw] bg-[#6a52e8] px-[2.5cqw] py-[0.8cqw]">{action}</span>
    </div>
    <div className="relative min-h-0 flex-1">{children}</div>
  </div>
);
const Panel = ({ children }: { children: ReactNode }) => <div className="flex w-[27%] flex-col gap-[2.2cqw] border-l border-white/10 bg-white/5 p-[2.5cqw]">{children}</div>;

function ImageMock() {
  return (
    <Window title="Sunset.jpg" action="Export">
      <div className="flex size-full">
        <div className="relative min-w-0 flex-1 p-[3cqw]">
          <div className="size-full overflow-hidden rounded-[1.5cqw]"><Lake p="m1" /></div>
          <div className="lp-crop absolute inset-[7cqw] border-[0.4cqw] border-white">
            <div className="grid size-full grid-cols-3 grid-rows-3">{Array.from({ length: 9 }, (_, i) => <i key={i} className="border border-white/30" />)}</div>
            {["-top-[1cqw] -left-[1cqw]", "-top-[1cqw] -right-[1cqw]", "-bottom-[1cqw] -left-[1cqw]", "-right-[1cqw] -bottom-[1cqw]"].map((c) => <i key={c} className={`absolute size-[2cqw] bg-white ${c}`} />)}
          </div>
        </div>
        <Panel>
          {[["Brightness", 62], ["Contrast", 74], ["Colour", 85]].map(([n, v], i) => (
            <div key={n}>{n}<div className="mt-[1cqw] h-[1cqw] rounded-full bg-white/15"><div className="lp-fill h-full rounded-full bg-[#a99aff]" style={{ width: `${v}%`, animationDelay: `${i * 0.5}s` }} /></div></div>
          ))}
          <div className="grid grid-cols-2 gap-[1cqw] text-center">{["Crop", "Rotate", "Text", "Flip"].map((t) => <span key={t} className="rounded-[1cqw] bg-white/10 py-[1.2cqw]">{t}</span>)}</div>
        </Panel>
      </div>
    </Window>
  );
}

function ProductMock() {
  return (
    <Window title="Perfume listing" action="Download ZIP">
      <div className="flex size-full gap-[2.5cqw] p-[3cqw]">
        <div className="relative min-w-0 flex-1 overflow-hidden rounded-[1.5cqw]">
          <Bottle p="m2" />
          <span className="lp-bob absolute top-[2cqw] left-[2cqw] rounded-full bg-white px-[2cqw] py-[1cqw] text-[#2a0f4a]">New arrival</span>
        </div>
        <div className="flex w-[24%] flex-col gap-[2cqw] text-center text-[1.9cqw]">
          {[["Square", "1 / 1"], ["Portrait", "4 / 5"], ["Wide", "16 / 9"]].map(([n, r], i) => (
            <div key={n} className="flex min-h-0 flex-1 flex-col items-center gap-[0.6cqw]">
              <div className={`min-h-0 flex-1 overflow-hidden rounded-[1cqw] ${i ? "" : "ring-[0.5cqw] ring-[#ffb327]"}`} style={{ aspectRatio: r, maxWidth: "100%" }}><Bottle p={`m2${i}`} /></div>{n}
            </div>
          ))}
        </div>
      </div>
    </Window>
  );
}

function PdfMock() {
  return (
    <Window title="Admission-form.pdf" action="Merge PDF">
      <div className="flex size-full">
        <div className="flex min-w-0 flex-1 items-center justify-center">
          {["#e8316f", "#6a52e8", "#0b7a75"].map((c, i) => (
            <div key={c} className="-mx-[1.5cqw] w-[31%]" style={{ rotate: `${(i - 1) * 7}deg`, translate: `0 ${i === 1 ? -2 : 2}cqw`, zIndex: i === 1 ? 2 : 1 }}>
              <div className="lp-bob aspect-[3/4] rounded-[1cqw] bg-white p-[2cqw] text-[#2a0f4a] shadow-2xl shadow-black/50" style={{ animationDelay: `${i * 0.6}s` }}>
                <div className="h-[3cqw] rounded-[0.6cqw]" style={{ background: c }} />
                {[90, 70, 85, 60, 80].map((w) => <i key={w} className="mt-[1.8cqw] block h-[0.9cqw] rounded bg-black/15" style={{ width: `${w}%` }} />)}
                {i === 1 ? (
                  <svg viewBox="0 0 100 40" className="mt-[2cqw] w-full" fill="none" stroke="#1b1560" strokeWidth="2.5" strokeLinecap="round"><path className="lp-sign" pathLength={1} d="M5 28C18 2 26 6 20 30s14-22 24-12-6 16 6 12 14-18 18-8 2 10 26-2" /></svg>
                ) : <div className="mt-[2cqw] grid grid-cols-3 gap-px bg-black/20 p-px">{Array.from({ length: 9 }, (_, n) => <i key={n} className="h-[2cqw] bg-white" />)}</div>}
                <span className="mt-[1cqw] block text-right text-[1.6cqw]">{i + 1} / 3</span>
              </div>
            </div>
          ))}
        </div>
        <Panel>{["Split", "Sign", "Redact", "Compress", "OCR", "To Word"].map((t, i) => <span key={t} className={`rounded-[1cqw] px-[2cqw] py-[1.3cqw] ${i === 1 ? "bg-[#e8316f]" : "bg-white/10"}`}>{t}</span>)}</Panel>
      </div>
    </Window>
  );
}

const Opening = () => (
  <svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
    <rect width="1000" height="640" fill="#ffb327" />
    <circle cx="90" cy="600" r="230" fill="#e8316f" /><circle cx="930" cy="40" r="210" fill="#0b7a75" />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={(i * 137) % 1000} y={(i * 89) % 640} width="22" height="9" rx="3" fill={["#e8316f", "#6a52e8", "#ffffff"][i % 3]} transform={`rotate(${i * 47} ${(i * 137) % 1000} ${(i * 89) % 640})`} />)}
    <g textAnchor="middle" fontWeight="800" fontFamily="Bricolage Grotesque, sans-serif" fill="#2a0f4a">
      <text x="500" y="160" fontSize="44">Anand Sweets &amp; Bakery</text>
      <text x="500" y="300" fontSize="100" textLength="640" lengthAdjust="spacingAndGlyphs">Grand Opening</text>
      <text x="500" y="535" fontSize="40">Sunday, 10 am onwards</text>
    </g>
    <rect x="290" y="370" width="420" height="88" rx="44" fill="#2a0f4a" />
    <text x="500" y="428" textAnchor="middle" fontSize="42" fontWeight="800" fill="#fff">Free sweets for all</text>
  </svg>
);

function DesignMock() {
  return (
    <Window title="Grand opening" action="Export PNG">
      <div className="flex size-full">
        <div className="relative min-w-0 flex-1 p-[3cqw]">
          <div className="size-full overflow-hidden rounded-[1.5cqw]"><Opening /></div>
          <div className="lp-pick absolute top-[31%] right-[12%] left-[12%] h-[20%] border-[0.4cqw] border-[#3ee0ac]">
            {["-top-[1cqw] -left-[1cqw]", "-top-[1cqw] -right-[1cqw]", "-bottom-[1cqw] -left-[1cqw]", "-right-[1cqw] -bottom-[1cqw]"].map((c) => <i key={c} className={`absolute size-[2cqw] rounded-full bg-[#3ee0ac] ${c}`} />)}
          </div>
        </div>
        <Panel>
          Layers
          {["Heading", "Offer text", "Date", "Confetti", "Background"].map((t, i) => <span key={t} className={`rounded-[1cqw] px-[2cqw] py-[1.3cqw] ${i ? "bg-white/10" : "bg-[#0b7a75]"}`}>{t}</span>)}
          <div className="mt-auto flex justify-between">{["#ffb327", "#e8316f", "#3ee0ac", "#ffffff"].map((c) => <i key={c} className="size-[4cqw] rounded-full" style={{ background: c }} />)}</div>
        </Panel>
      </div>
    </Window>
  );
}

export const mockups: Record<string, () => ReactNode> = { image: ImageMock, product: ProductMock, pdf: PdfMock, design: DesignMock };
