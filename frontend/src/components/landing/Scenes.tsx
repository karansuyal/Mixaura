// Detailed vector artwork for the before/after demo. Sharp on every screen.
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const view = { viewBox: "0 0 1000 640", preserveAspectRatio: "xMidYMid slice", width: "100%", height: "100%" } as const;
const Grad = ({ id, stops, x2 = 0, y2 = 1 }: { id: string; stops: string[]; x2?: number; y2?: number }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>{stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}</linearGradient>
);
const Glow = ({ id, color }: { id: string; color: string }) => (
  <radialGradient id={id}><stop stopColor={color} /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
);

export function Lake({ p }: { p: string }) {
  const hills = (
    <>
      <path d="M0 400 90 300 170 345 300 190 395 300 470 250 590 385 720 215 830 330 900 290 1000 370V420H0Z" fill={`url(#${p}far)`} />
      <path d="M300 190 335 232 320 228 305 250 290 232 265 232ZM720 215 757 258 737 252 722 275 706 252 685 258Z" fill="#ffe3d1" />
      <path d="M0 360 120 330 230 390 360 320 520 420H0ZM560 420 690 350 800 385 920 320 1000 345V420Z" fill="#3b1f66" />
    </>
  );
  return (
    <svg {...view}>
      <defs>
        <Grad id={`${p}sky`} stops={["#1b1560", "#6b3fa0", "#e8577a", "#ffb35c"]} />
        <Grad id={`${p}far`} stops={["#9a5fa8", "#5a3184"]} />
        <Grad id={`${p}water`} stops={["#c4587f", "#3a2274", "#120c3a"]} />
        <Glow id={`${p}sun`} color="#ffe29a" />
      </defs>
      <rect width="1000" height="420" fill={`url(#${p}sky)`} />
      {range(60).map((i) => <circle key={i} cx={(i * 173) % 1000} cy={(i * 67) % 170} r={i % 7 ? 1 : 2} fill="#fff" opacity=".7" />)}
      <circle cx="520" cy="300" r="190" fill={`url(#${p}sun)`} />
      <circle cx="520" cy="300" r="52" fill="#fff0c2" />
      {hills}
      <rect y="420" width="1000" height="220" fill={`url(#${p}water)`} />
      <g transform="translate(0 840) scale(1 -1)" opacity=".3">{hills}</g>
      {range(34).map((i) => <rect key={i} x={520 - 90 + ((i * 47) % 60) - i} y={428 + i * 6} width={120 + ((i * 29) % 70)} height="2" rx="1" fill="#ffd59a" opacity={0.8 - i * 0.02} />)}
      {range(26).map((i) => { const x = i < 13 ? i * 17 - 10 : 790 + (i - 13) * 18, h = 70 + ((i * 37) % 80); return <path key={i} d={`M${x} ${640 - h}l22 ${h * 0.5}h-10l18 ${h * 0.55}h-60l18 -${h * 0.55}h-10Z`} fill="#0b0826" />; })}
    </svg>
  );
}

export function Bottle({ p }: { p: string }) {
  return (
    <svg {...view}>
      <defs>
        <Grad id={`${p}wall`} stops={["#2a0f4a", "#8d2a6b", "#ff9a6a"]} />
        <Grad id={`${p}glass`} x2={1} y2={0} stops={["#7a2e10", "#ffb64a", "#ffdc8a", "#c9601c", "#6b2410"]} />
        <Grad id={`${p}gold`} x2={1} y2={0} stops={["#8a5a12", "#ffe7a3", "#c8912c", "#fff2c4", "#8a5a12"]} />
        <Grad id={`${p}stone`} stops={["#f3b7a0", "#7d3a5c"]} />
        <Glow id={`${p}light`} color="#ffe7c2" />
      </defs>
      <rect width="1000" height="640" fill={`url(#${p}wall)`} />
      <circle cx="520" cy="250" r="340" fill={`url(#${p}light)`} opacity=".75" />
      <path d="M720 0h90L560 640H380ZM860 0h40L700 640h-70Z" fill="#fff" opacity=".07" />
      <path d="M260 500c0-34 110-52 240-52s240 18 240 52v140H260Z" fill={`url(#${p}stone)`} />
      <ellipse cx="500" cy="500" rx="240" ry="52" fill="#ffd2bd" />
      <ellipse cx="520" cy="505" rx="150" ry="24" fill="#4a1438" opacity=".45" />
      <rect x="390" y="220" width="220" height="285" rx="42" fill={`url(#${p}glass)`} />
      <rect x="406" y="236" width="18" height="250" rx="9" fill="#fff" opacity=".55" />
      <rect x="576" y="250" width="8" height="220" rx="4" fill="#fff" opacity=".3" />
      <rect x="455" y="190" width="90" height="34" fill={`url(#${p}gold)`} />
      <rect x="437" y="105" width="126" height="90" rx="12" fill={`url(#${p}gold)`} />
      <rect x="422" y="305" width="156" height="110" rx="6" fill="#fff6ea" />
      <text x="500" y="358" textAnchor="middle" fontSize="34" fontWeight="800" letterSpacing="3" fill="#4a1438">AURA</text>
      <text x="500" y="390" textAnchor="middle" fontSize="15" fill="#4a1438">eau de parfum, 50 ml</text>
      {[[200, 470, 46], [805, 455, 62], [150, 180, 18], [850, 190, 26]].map(([x, y, r]) => (
        <g key={x}><circle cx={x} cy={y} r={r} fill="#ff8f6b" /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill="#ffe0cf" opacity=".85" /></g>
      ))}
    </svg>
  );
}

export function Festival({ p }: { p: string }) {
  return (
    <svg {...view}>
      <defs>
        <Grad id={`${p}night`} stops={["#14083d", "#4b1366", "#a11e62"]} />
        <Grad id={`${p}clay`} stops={["#e2703a", "#7c2b16"]} />
        <Glow id={`${p}flame`} color="#ffc44d" />
      </defs>
      <rect width="1000" height="640" fill={`url(#${p}night)`} />
      <g transform="translate(500 300)" fill="none" stroke="#ffb327" opacity=".3">
        {range(24).map((i) => <ellipse key={i} cx="0" cy="-190" rx="38" ry="100" transform={`rotate(${i * 15})`} />)}
        <circle r="92" /><circle r="290" strokeDasharray="3 12" strokeWidth="5" />
      </g>
      {[[150, 130, "#3ee0ac"], [850, 150, "#ffd84d"], [790, 60, "#ff6fae"]].map(([x, y, c]) => (
        <g key={String(x)} transform={`translate(${x} ${y})`} stroke={String(c)} strokeWidth="4" strokeLinecap="round">{range(16).map((i) => <path key={i} d="M0-28V-70" transform={`rotate(${i * 22.5})`} />)}</g>
      ))}
      <text x="500" y="285" textAnchor="middle" fontSize="118" fontWeight="800" fill="#ffd36b" fontFamily="Baloo 2, sans-serif">शुभ दीपावली</text>
      <text x="500" y="355" textAnchor="middle" fontSize="34" fill="#fff">Festive offers at your favourite store</text>
      {[190, 345, 500, 655, 810].map((x, i) => (
        <g key={x} transform={`translate(${x} ${510 + (i % 2) * 34})`}>
          <circle cy="-35" r="85" fill={`url(#${p}flame)`} />
          <path d="M0-78C26-45 22-14 0-10-22-14-24-42 0-78Z" fill="#ffb327" /><path d="M0-50C11-34 9-16 0-14-9-16-11-32 0-50Z" fill="#fff4c4" />
          <path d="M-66-6h132C58 36 30 50 0 50S-58 36-66-6Z" fill={`url(#${p}clay)`} />
          <ellipse cy="-6" rx="66" ry="11" fill="#ffb066" />
          {range(7).map((d) => <circle key={d} cx={-42 + d * 14} cy={18 + (d % 2) * 7} r="3.5" fill="#ffe08a" />)}
        </g>
      ))}
    </svg>
  );
}
