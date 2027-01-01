import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";
import tools from "../lib/tools.json";
import { useAuth } from "../lib/auth";

export default function ToolPage({ tool, children }: { tool: (typeof tools)[number]; children: ReactNode }) {
  const { user } = useAuth();
  useEffect(() => {
    const old = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const text = meta?.getAttribute("content") ?? "";
    document.title = `${tool.title} | Mixaura`;
    meta?.setAttribute("content", tool.description);
    return () => { document.title = old; meta?.setAttribute("content", text); };
  }, [tool]);
  const related = tools.filter((t) => t.studio === tool.studio && t.slug !== tool.slug);
  return (
    <>
      {!user && tool.studio === "pdf" && tool.tool !== "ocr" && <p className="card mb-4 p-4 text-sm"><Link to="/login" onClick={() => sessionStorage.setItem("next", `/${tool.slug}`)} className="font-bold text-link">Log in</Link> before choosing a file. This tool runs on our server.</p>}
      {(tool.studio === "product" || tool.studio === "design") && <header className="mb-4"><h1 className="text-2xl font-bold">{tool.title}</h1><p className="text-muted">{tool.description}</p></header>}
      {children}
      {related.length > 0 && <nav aria-label="Related tools" className="mt-10 flex flex-wrap gap-3">{related.map((t) => <Link key={t.slug} to={`/${t.slug}`} className="card px-4 py-2 text-sm font-semibold">{t.title}</Link>)}</nav>}
    </>
  );
}
