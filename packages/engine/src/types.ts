export type Vec3 = [number, number, number];
export type Axis = "x" | "y" | "z";

export interface Fangpunkt {
  id: string;
  position: Vec3;
  axis: Axis;
  kind: "profile-end" | "nut" | "module-mount" | "center";
}

export interface BomLine {
  artikelnr: string;
  benennung: string;
  menge: number;
  laenge_mm: number | null;
  gewicht_g: number;
}

export interface CatalogPart {
  id: string;
  artikelnr: string;
  benennung: string;
  gewicht_g: number;
  gewicht_g_per_mm: number | null;
  mesh: string;
  thumbnail: string | null;
  fangpunkte: Fangpunkt[];
  parametric: { axis: Axis; min_mm: number; max_mm: number; default_mm: number } | null;
  bom: BomLine[];
}

export interface SceneNode {
  nodeId: string;
  partId: string;
  position: Vec3;
  rotation: Vec3;
  length_mm: number | null;
  parentNodeId: string | null;
  parentFangpunktId: string | null;
  ownFangpunktId: string | null;
}

export interface Scene {
  nodes: SceneNode[];
}