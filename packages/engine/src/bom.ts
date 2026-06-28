import type { Scene, CatalogPart, BomLine } from "./types";

export function computeBom(scene: Scene, catalog: Record<string, CatalogPart>): BomLine[] {
  const acc = new Map<string, BomLine>();
  for (const node of scene.nodes) {
    const part = catalog[node.partId];
    if (!part) continue;

    if (part.parametric && part.gewicht_g_per_mm != null && node.length_mm != null) {
      const len = node.length_mm;
      const line: BomLine = {
        artikelnr: part.artikelnr,
        benennung: part.benennung,
        menge: 1,
        laenge_mm: len,
        gewicht_g: Math.round(part.gewicht_g_per_mm * len),
      };
      mergeLine(acc, line);
      continue;
    }

    for (const line of part.bom) {
      mergeLine(acc, { ...line });
    }
  }
  return [...acc.values()].sort(
    (a, b) => a.artikelnr.localeCompare(b.artikelnr) || (a.laenge_mm ?? 0) - (b.laenge_mm ?? 0),
  );
}

function mergeLine(acc: Map<string, BomLine>, line: BomLine): void {
  const key = `${line.artikelnr}|${line.laenge_mm ?? ""}`;
  const existing = acc.get(key);
  if (existing) {
    existing.menge += line.menge;
    existing.gewicht_g += line.gewicht_g;
  } else {
    acc.set(key, line);
  }
}