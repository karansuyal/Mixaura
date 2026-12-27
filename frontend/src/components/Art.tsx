// Vector artwork: sharp on every screen.
const Frame = ({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) => (
  <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Sample ${id} artwork`} className={className}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2b1a78" /><stop offset="1" stopColor="#b58cff" /></linearGradient></defs>
    <rect width="320" height="220" fill={`url(#${id})`} />{children}
  </svg>
);
export const Mountain = ({ className }: { className?: string }) => (
  <Frame id="mountain" className={className}><circle cx="240" cy="62" r="20" fill="#ffd9a8" /><path d="M0 160 80 70l45 52 40-62 80 100Z" fill="#4a35a8" /><path d="m142 96 23-36 25 31-16-6-10 12-8-7Z" fill="#fff" /><path d="M120 160 225 92l95 68Z" fill="#35248a" /><rect y="160" width="320" height="60" fill="#1b1259" /><path d="M60 178h90M180 196h80" stroke="#a99aff" strokeWidth="3" /></Frame>
);
export const Sneaker = ({ className }: { className?: string }) => (
  <Frame id="product" className={className}><path d="M50 176h220v44H50Z" fill="#d9ccff" /><path d="M62 154c2-30 8-58 22-62 14 22 38 25 62 7l52 37c24 12 62 10 62 34v4H62Z" fill="#fff" /><path d="M62 166h198v6c0 5-4 8-9 8H70c-5 0-8-4-8-8Z" fill="#7962f5" /><path d="m152 108-13 18m30-6-13 18m30-6-12 17" stroke="#7962f5" strokeWidth="5" strokeLinecap="round" /></Frame>
);
export const Poster = ({ className }: { className?: string }) => (
  <Frame id="poster" className={className}><circle cx="265" cy="45" r="60" fill="#ff6fae" /><circle cx="40" cy="205" r="70" fill="#ffb02e" /><g textAnchor="middle" fontWeight="800" fill="#fff"><text x="160" y="105" fontSize="62">BIG</text><text x="160" y="165" fontSize="62" fill="#ffe14d">SALE</text></g></Frame>
);
