import { describe, it, expect } from "vitest";
import { createScene, addPart } from "../scene";
import { computeBom } from "../bom";
import type { CatalogPart } from "../types";

const grundmodul: CatalogPart = {
  id: "grundmodul-lr2",
  artikelnr: "29.08.0001",
  benennung: "Rollcontainer Grundmodul LR2",
  gewicht_g: 18000,
  gewicht_g_per_mm: null,
  mesh: "dist/grundmodul-lr2.glb",
  thumbnail: null,
  fangpunkte: [],
  parametric: null,
  bom: [
    { artikelnr: "29.08.0001", benennung: "Rollcontainer Grundmodul LR2", menge: 1, laenge_mm: null, gewicht_g: 18000 },
  ],
};
const catalog: Record<string, CatalogPart> = { "grundmodul-lr2": grundmodul };

describe("computeBom (fixed parts)", () => {
  it("emits one aggregated line for two identical modules", () => {
    let s = createScene();
    s = addPart(s, "grundmodul-lr2");
    s = addPart(s, "grundmodul-lr2");
    const bom = computeBom(s, catalog);
    expect(bom).toEqual([
      { artikelnr: "29.08.0001", benennung: "Rollcontainer Grundmodul LR2", menge: 2, laenge_mm: null, gewicht_g: 36000 },
    ]);
  });
});

const profil30: CatalogPart = {
  id: "profil-30x30",
  artikelnr: "20.1001/0",
  benennung: "Profil 30x30",
  gewicht_g: 0,
  gewicht_g_per_mm: 1.05,
  mesh: "dist/profil-30x30.glb",
  thumbnail: null,
  fangpunkte: [],
  parametric: { axis: "x", min_mm: 50, max_mm: 3000, default_mm: 500 },
  bom: [{ artikelnr: "20.1001/0", benennung: "Profil 30x30", menge: 1, laenge_mm: 0, gewicht_g: 0 }],
};

describe("computeBom (parametric profiles)", () => {
  it("computes weight from length and keeps different lengths separate", () => {
    const cat = { "profil-30x30": profil30 };
    let s = createScene();
    s = addPart(s, "profil-30x30", { length_mm: 500 });
    s = addPart(s, "profil-30x30", { length_mm: 500 });
    s = addPart(s, "profil-30x30", { length_mm: 1500 });
    const bom = computeBom(s, cat);
    expect(bom).toEqual([
      { artikelnr: "20.1001/0", benennung: "Profil 30x30", menge: 2, laenge_mm: 500, gewicht_g: 1050 },
      { artikelnr: "20.1001/0", benennung: "Profil 30x30", menge: 1, laenge_mm: 1500, gewicht_g: 1575 },
    ]);
  });
});