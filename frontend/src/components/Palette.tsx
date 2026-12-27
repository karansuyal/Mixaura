import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Search } from "lucide-react";
import { studios } from "../lib/studios";

const items = [
  { name: "Overview", to: "/" },
  ...studios.map((s) => ({ name: s.name, to: `/studio/${s.id}` })),
  ...["New Year", "Diwali", "Holi", "Republic Day", "Offer", "Restaurant"].map((t) => ({ name: `${t} template`, to: `/studio/design?t=${encodeURIComponent(t)}` })),
  { name: "Account settings", to: "/settings" },
];

export default function Palette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const go = useNavigate();
  const found = items.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()));
  const open = () => { if (!dialog.current?.open) { setQ(""); dialog.current?.showModal(); } };
  const pick = (to: string) => { dialog.current?.close(); go(to); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <>
      <button aria-label="Search" onClick={open} className="mr-auto hidden h-10 w-full max-w-xs items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-sm text-muted md:flex">
        <Search className="size-4" />Search tools and templates<kbd className="ml-auto text-xs">Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label="Search" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="mx-auto mt-24 w-[min(32rem,92vw)] rounded-[14px] border border-border bg-surface p-0 text-text shadow-2xl backdrop:bg-black/60">
        <form onSubmit={(e) => { e.preventDefault(); if (found[0]) pick(found[0].to); }}>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a tool or template…" aria-label="Search tools" className="h-14 w-full border-b border-border bg-transparent px-4 outline-none" />
        </form>
        <ul className="max-h-72 overflow-y-auto p-2">
          {found.map((i) => <li key={i.to}><button className="w-full rounded-[10px] px-3 py-2.5 text-left text-sm hover:bg-surface-2" onClick={() => pick(i.to)}>{i.name}</button></li>)}
          {!found.length && <li className="p-3 text-sm text-muted">Nothing found.</li>}
        </ul>
      </dialog>
    </>
  );
}
