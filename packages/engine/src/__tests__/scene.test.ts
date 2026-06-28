import { describe, it, expect } from "vitest";
import { createScene, addPart, snapPart } from "../scene";
import type { CatalogPart } from "../types";

describe("createScene", () => {
  it("returns an empty scene with no nodes", () => {
    const scene = createScene();
    expect(scene.nodes).toEqual([]);
  });
});

describe("addPart", () => {
  it("adds a node without mutating the input scene", () => {
    const s0 = createScene();
    const s1 = addPart(s0, "grundmodul-lr2");
    expect(s0.nodes).toHaveLength(0);
    expect(s1.nodes).toHaveLength(1);
    expect(s1.nodes[0]).toMatchObject({
      nodeId: "n1",
      partId: "grundmodul-lr2",
      position: [0, 0, 0],
      length_mm: null,
    });
  });
});

const modul: CatalogPart = {
  id: "modul", artikelnr: "A", benennung: "Modul", gewicht_g: 1, gewicht_g_per_mm: null,
  mesh: "m.glb", thumbnail: null,
  fangpunkte: [{ id: "top", position: [100, 200, 0], axis: "z", kind: "module-mount" }],
  parametric: null, bom: [],
};
const platte: CatalogPart = {
  id: "platte", artikelnr: "B", benennung: "Platte", gewicht_g: 1, gewicht_g_per_mm: null,
  mesh: "p.glb", thumbnail: null,
  fangpunkte: [{ id: "anchor", position: [10, 0, 0], axis: "z", kind: "module-mount" }],
  parametric: null, bom: [],
};
const cat: Record<string, CatalogPart> = { modul, platte };

describe("snapPart", () => {
  it("positions child so its fangpunkt meets the parent fangpunkt", () => {
    let s = createScene();
    s = addPart(s, "modul", { nodeId: "p1", position: [5, 5, 5] });
    s = snapPart(s, cat, { nodeId: "p1", fangpunktId: "top" }, { partId: "platte", fangpunktId: "anchor" });

    const child = s.nodes.find((n) => n.partId === "platte");
    expect(child?.position).toEqual([95, 205, 5]);
    expect(child?.parentNodeId).toBe("p1");
    expect(child?.parentFangpunktId).toBe("top");
    expect(child?.ownFangpunktId).toBe("anchor");
  });

  it("throws on unknown parent node", () => {
    const s = addPart(createScene(), "modul", { nodeId: "p1" });
    expect(() => snapPart(s, cat, { nodeId: "nope", fangpunktId: "top" }, { partId: "platte", fangpunktId: "anchor" }))
      .toThrow("unknown parent node");
  });
});