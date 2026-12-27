// Vector art: stays sharp at any size and pixel density.
export default function LaptopArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" className={className}>
      <defs><linearGradient id="la" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9b6bff" /><stop offset="1" stopColor="#3d22b8" /></linearGradient></defs>
      <ellipse cx="170" cy="160" rx="130" ry="14" fill="#7962f5" opacity=".25" />
      <path d="M92 36h150a8 8 0 0 1 8 8v96H84V44a8 8 0 0 1 8-8Z" fill="#17144a" stroke="url(#la)" strokeWidth="3" />
      <rect x="94" y="47" width="146" height="84" rx="3" fill="url(#la)" />
      <path d="m94 131 42-48 26 28 22-20 56 40Z" fill="#1d1668" /><circle cx="207" cy="69" r="9" fill="#e9ddff" />
      <path d="M58 140h218l-12 14H72Z" fill="url(#la)" />
      {[[40, 58, 28], [262, 16, 24], [286, 74, 18]].map(([x, y, s]) => (
        <g key={x}><rect x={x} y={y} width={s} height={s} rx="6" fill="url(#la)" /><circle cx={x + s / 2} cy={y + s / 2} r={s / 5} fill="#fff" /></g>
      ))}
    </svg>
  );
}
