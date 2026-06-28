import { create } from "zustand";

// ---- Types (mirrored from engine) ----

export interface BomLine {
  artikelnr: string;
  benennung: string;
  menge: number;
  laenge_mm: number | null;
  gewicht_g: number | null;
}

export interface Fangpunkt {
  id: string;
  position: [number, number, number];
  axis: "x" | "y" | "z";
  kind: "profile-end" | "nut" | "module-mount" | "center";
}

export interface BaseModule {
  id: string;
  name: string;
  description: string;
  artikelnr: string;
  variant: string;
  mesh: string;
  dimensions_mm: { x: number; y: number; z: number };
  weight_g: number | null;
  fangpunkte: Fangpunkt[];
  bom: BomLine[];
}

export interface Catalog {
  baseModules: BaseModule[];
  addonModules: unknown[];
  profiles: unknown[];
  connectors: unknown[];
  meshAssets: Record<string, unknown>;
}

// ---- Store ----

interface ConfigState {
  /** Currently selected base module ID */
  selectedModuleId: string | null;
  /** Full catalog data */
  catalog: Catalog | null;
  /** Loading state */
  loading: boolean;
  /** Error */
  error: string | null;

  // Actions
  setCatalog: (catalog: Catalog) => void;
  selectModule: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  selectedModuleId: null,
  catalog: null,
  loading: false,
  error: null,

  setCatalog: (catalog) => set({ catalog, loading: false, error: null }),

  selectModule: (id) => set({ selectedModuleId: id }),

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error, loading: false }),
}));

// ---- Derived selectors ----

export function useSelectedModule(): BaseModule | null {
  const { catalog, selectedModuleId } = useConfigStore();
  if (!catalog || !selectedModuleId) return null;
  return catalog.baseModules.find((m) => m.id === selectedModuleId) ?? null;
}

export function useBomLines(): BomLine[] {
  const mod = useSelectedModule();
  if (!mod) return [];
  return mod.bom;
}