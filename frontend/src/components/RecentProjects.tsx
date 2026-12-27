import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { FolderOpen, Trash2 } from "lucide-react";
import { deleteProject, listProjects, thumbUrl, type Project } from "../lib/projects";

export default function RecentProjects({ onCount }: { onCount?: (n: number) => void }) {
  const [items, setItems] = useState<Project[] | null>(null);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<number | null>(null);
  const load = useCallback(() => {
    setError("");
    listProjects().then(setItems, () => setError("Projects couldn’t be loaded."));
  }, []);
  useEffect(load, [load]);
  useEffect(() => { if (items) onCount?.(items.length); }, [items, onCount]);

  async function remove(id: number) {
    if (confirm !== id) return setConfirm(id);
    try { await deleteProject(id); load(); } catch { setError("Delete failed."); }
  }

  if (error) return <p role="alert" className="mt-3 text-error">{error} <button className="font-semibold text-link" onClick={load}>Try again</button></p>;
  if (!items) return <p role="status" className="mt-3 text-muted">Loading projects…</p>;
  if (!items.length) return (
    <div className="mt-3 rounded-[14px] border border-dashed border-border px-4 py-10 text-center">
      <FolderOpen className="mx-auto size-6 text-muted" />
      <p className="mt-3 font-medium">No projects yet</p>
      <Link to="/studio/image" className="text-sm font-semibold text-link">Edit your first image</Link>
    </div>
  );
  return (
    <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((p) => (
        <li key={p.id} className="overflow-hidden rounded-[14px] border border-border bg-surface">
          <Link to={`/studio/image?project=${p.id}`}>
            <img src={thumbUrl(p)} alt="" loading="lazy" className="h-32 w-full bg-surface-2 object-contain" />
            <p className="truncate px-3 pt-2 text-sm font-semibold">{p.name}</p>
          </Link>
          <div className="flex items-center justify-between pl-3 text-xs text-muted">
            {new Date(p.updated_at).toLocaleDateString()}
            <button aria-label={`Delete ${p.name}`} className="flex h-10 items-center gap-1 px-3 hover:text-error" onClick={() => void remove(p.id)} onBlur={() => setConfirm(null)}>
              <Trash2 className="size-4" />{confirm === p.id && "Confirm"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
