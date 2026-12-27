import { api, BASE } from "../api";

export type Project = { id: number; name: string; updated_at: string };
export const listProjects = () => api<Project[]>("/api/v1/projects");
export const deleteProject = (id: number) => api(`/api/v1/projects/${id}`, undefined, "DELETE");
export const imageUrl = (p: { id: number; updated_at?: string }) => `${BASE}/api/v1/projects/${p.id}/image?v=${p.updated_at ?? ""}`;

export const thumbUrl = (p: { id: number; updated_at: string }) => `${BASE}/api/v1/projects/${p.id}/thumb?v=${p.updated_at}`;

export async function saveProject(id: number | null, name: string, image: Blob): Promise<Project> {
  const url = id ? `${BASE}/api/v1/projects/${id}` : `${BASE}/api/v1/projects?name=${encodeURIComponent(name.slice(0, 100) || "image")}`;
  const res = await fetch(url, { method: id ? "PUT" : "POST", credentials: "include", headers: { "Content-Type": image.type }, body: image });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.detail ?? "Save failed");
  return res.json();
}
