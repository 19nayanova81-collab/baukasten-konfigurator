import { useEffect } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Viewer3D } from "./components/Viewer3D";
import { ModuleSelector, BomTable } from "./components/ModuleSelector";
import { useConfigStore } from "./stores/useConfigStore";
import type { Catalog } from "./stores/useConfigStore";

/** Fetch the catalog JSON on mount */
function useCatalogLoader() {
  const { setCatalog, setLoading, setError } = useConfigStore();

  useEffect(() => {
    setLoading(true);
    fetch("/catalog.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Catalog) => {
        console.log("[App] Catalog loaded:", data.baseModules?.length, "base modules");
        setCatalog(data);
        // Auto-select first module
        if (data.baseModules.length > 0) {
          useConfigStore.getState().selectModule(data.baseModules[0].id);
        }
      })
      .catch((err: Error) => {
        console.error("[App] Catalog fetch error:", err);
        setError(err.message);
      });
  }, [setCatalog, setLoading, setError]);
}

/** Main app layout */
export function App() {
  const { loading, error } = useConfigStore();
  useCatalogLoader();

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 bg-[var(--brand-navy)] text-white shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold tracking-tight">Baukasten Konfigurator</h1>
          <span className="text-xs bg-white/20 rounded px-2 py-0.5">Modul 1 — Rollcontainer</span>
        </div>
        <div className="text-xs opacity-70">MiniTec © 2026</div>
      </header>

      {/* Main content: 3D + sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* 3D Viewer */}
        <main className="flex-1 p-3">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-sm text-gray-500">Katalog wird geladen…</p>
              </div>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-center h-full">
              <div className="bg-red-50 text-red-700 rounded-lg p-4 max-w-md">
                <p className="font-semibold">Fehler beim Laden</p>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          )}
          {!loading && !error && (
            <ErrorBoundary>
              <Viewer3D />
            </ErrorBoundary>
          )}
        </main>

        {/* Sidebar */}
        <aside className="w-80 shrink-0 border-l border-gray-200 bg-white overflow-y-auto p-4 space-y-6">
          <ModuleSelector />
          <BomTable />
        </aside>
      </div>
    </div>
  );
}