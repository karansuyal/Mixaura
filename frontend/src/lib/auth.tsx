import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "../api";

export type User = { email: string; credits: number; is_admin: boolean };
type Auth = { user: User | null; loading: boolean; error: string; refresh: () => Promise<void>; logout: () => Promise<void> };
const Ctx = createContext<Auth>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    setError("");
    try { setUser(await api<User>("/api/v1/users/me")); }
    catch (e) {
      setUser(null);
      if (!(e instanceof ApiError && e.status === 401)) setError("Can’t reach Mixaura. Check that the API is running.");
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener("unauthorized", expire);
    return () => window.removeEventListener("unauthorized", expire);
  }, []);
  const logout = async () => { await api("/api/v1/auth/logout", undefined, "POST"); setUser(null); };
  return <Ctx.Provider value={{ user, loading, error, refresh, logout }}>{children}</Ctx.Provider>;
}
