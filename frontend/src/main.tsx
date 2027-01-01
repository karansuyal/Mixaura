import { StrictMode, Suspense, lazy, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { LoaderCircle } from "lucide-react";
import { Button } from "./components/ui";
import { AuthProvider, useAuth } from "./lib/auth";
import AuthPage from "./pages/AuthPage";
import { Overview, Shell, Studio } from "./pages/Dashboard";
import "./tokens.css";
import tools from "./lib/tools.json";
import ToolPage from "./pages/ToolPage";
import ErrorBoundary from "./components/ErrorBoundary";
import { Admin, Credits } from "./pages/Insights";
import { Forgot, ResetPassword, Settings } from "./pages/Account";

const ImageHub = lazy(() => import("./pages/ImageHub"));
const DesignStudio = lazy(() => import("./pages/DesignStudio"));
const page = (name: "Pricing" | "Projects" | "Templates") => lazy(() => import("./pages/Browse").then((m) => ({ default: m[name] })));
const Pricing = page("Pricing"), Projects = page("Projects"), Templates = page("Templates");
const Landing = lazy(() => import("./pages/Landing"));
const ProductStudio = lazy(() => import("./pages/ProductStudio"));
const PdfHub = lazy(() => import("./pages/PdfHub"));

function Gate({ guest = false, open = false, children }: { guest?: boolean; open?: boolean; children: ReactNode }) {
  const { user, loading, error, refresh } = useAuth();
  const { pathname } = useLocation();
  if (loading && !open) return <div role="status" aria-label="Loading" className="grid min-h-dvh place-items-center"><LoaderCircle className="size-6 animate-spin text-link" /></div>;
  if (!guest && !user && pathname === "/") return <Suspense fallback={null}><Landing /></Suspense>;
  if (error && !open) return <div className="grid min-h-dvh place-content-center gap-4 p-6 text-center"><p role="alert">{error}</p><Button onClick={() => void refresh()}>Try again</Button></div>;
  if (guest) return user ? <Navigate to={sessionStorage.getItem("next") ?? "/"} replace /> : children;
  return user || open ? children : <Navigate to="/login" replace />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><ErrorBoundary><AuthProvider><BrowserRouter><Routes>
    <Route path="/login" element={<Gate guest><AuthPage key="login" /></Gate>} />
    <Route path="/signup" element={<Gate guest><AuthPage key="signup" signup /></Gate>} />
    <Route path="/forgot-password" element={<Forgot />} />
    <Route path="/reset-password" element={<ResetPassword />} />
    <Route element={<Gate open><Shell /></Gate>}>
      <Route path="studio/image" element={<Suspense fallback={<p role="status">Loading editor…</p>}><ImageHub /></Suspense>} />
      <Route path="studio/design" element={<div className="studio"><Suspense fallback={<p role="status">Loading editor…</p>}><DesignStudio /></Suspense></div>} />
      <Route path="studio/pdf" element={<Suspense fallback={<p role="status">Loading editor…</p>}><PdfHub /></Suspense>} />
      <Route path="studio/product" element={<div className="studio"><Suspense fallback={<p role="status">Loading editor…</p>}><ProductStudio /></Suspense></div>} />
      {tools.map((t) => <Route key={t.slug} path={t.slug} element={<ToolPage tool={t}><Suspense fallback={<p role="status">Loading editor…</p>}>
        {t.studio === "pdf" ? <PdfHub key={t.slug} tool={t.tool} /> : t.studio === "image" ? <ImageHub key={t.slug} tool={t.tool} /> : <div className="studio">{t.studio === "design" ? <DesignStudio /> : <ProductStudio />}</div>}
      </Suspense></ToolPage>} />)}
    </Route>
    <Route element={<Gate><Shell /></Gate>}>
      <Route path="projects" element={<Suspense fallback={<p role="status">Loading…</p>}><Projects /></Suspense>} />
      <Route path="templates" element={<Suspense fallback={<p role="status">Loading…</p>}><Templates /></Suspense>} />
      <Route path="pricing" element={<Suspense fallback={<p role="status">Loading…</p>}><Pricing /></Suspense>} />
      <Route path="credits" element={<Credits />} />
      <Route path="admin" element={<Admin />} />
      <Route path="settings" element={<Settings />} />
      <Route index element={<Overview />} />
      <Route path="studio/:id" element={<Studio />} />
      <Route path="*" element={<Studio />} />
    </Route>
  </Routes></BrowserRouter></AuthProvider></ErrorBoundary></StrictMode>,
);
