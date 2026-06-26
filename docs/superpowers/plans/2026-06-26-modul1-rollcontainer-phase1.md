# Modul 1 Rollcontainer — Phase 1 (Walking Skeleton) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein echtes MiniTec-Rollcontainer-Grundmodul von STEP → glTF → im Browser gerendert, ein zweites Teil per Fangpunkt darauf platziert, mit live aktualisierter Stückliste — die gesamte Architektur an echten Daten bewiesen.

**Architecture:** Isomorphe Regel-Engine (TypeScript, pure functions, läuft in Browser + Node) ist Single Source of Truth: hält Szenengraph + berechnet Stückliste. Frontend (React 19 + React Three Fiber) rendert den Szenengraph und lädt vorgebackene Draco-glTF-Bauteile. Eine Python-Pipeline konvertiert die STEP-Modelle (von Steffen aus iCAD exportiert) einmalig zu glTF. **Kein CAD-Kernel im Render-Pfad. STEP-Export (Phase 2) entsteht server-seitig aus dem Szenengraph-JSON, nie aus dem Mesh.**

**Tech Stack:** pnpm-Workspace (Monorepo) · TypeScript 5 strict · Vitest (Engine-Tests) · React 19 + Vite 6 + React Three Fiber + three.js + drei · Zustand · Tailwind 4 + Radix · Python 3.12 + trimesh/cascadio (STEP→glTF) + gltf-transform (Draco) · FastAPI (Backend-Stub, Export erst Phase 2).

## Global Constraints

- **Engine = pure TypeScript, keine Browser-/DOM-/three.js-Imports** — muss in Node (Vitest) und Browser laufen. Verstoß = Architekturfehler.
- **STEP/Geometrie NIE aus dem Mesh ableiten** — Export-Pfad (Phase 2) konsumiert Szenengraph-JSON, nicht glTF.
- **TypeScript strict** (`"strict": true`), kein `any` ohne `// eslint-disable` mit Begründung.
- **Dateinamen `kebab-case`**, kein `React.FC`, keine Class-Components, Listen-Keys = stabile IDs (UI-Standard).
- **Längeneinheit durchgängig Millimeter** (`_mm`-Suffix bei Längenfeldern), Gewicht in Gramm (`_g`).
- **TDD:** erst der fehlschlagende Test, dann Code. Gilt verbindlich für das `engine`-Paket.
- **Commits klein & fokussiert**, Conventional-Commits-Präfix (`feat:`/`test:`/`chore:`). Push nur auf Ansage.
- **Secrets:** nur `.env.example` committen.
- **Ports:** Frontend/Backend erst in `Elara Nova/docs/PORT-REGISTRY.md` reservieren (Platzhalter im Plan: FE 3046 / BE 8046 — vor Nutzung bestätigen).

---

## File Structure

```
baukasten-konfigurator/
├── package.json                      # pnpm workspace root
├── pnpm-workspace.yaml
├── packages/
│   └── engine/                       # PURE TS — Herzstück, voll getestet
│       ├── package.json
│       ├── tsconfig.json
│       ├── vitest.config.ts
│       └── src/
│           ├── types.ts              # Component, Fangpunkt, SceneNode, Scene, BomLine
│           ├── scene.ts              # createScene, addPart, snapPart
│           ├── bom.ts                # computeBom
│           ├── index.ts              # public exports
│           └── __tests__/
│               ├── scene.test.ts
│               └── bom.test.ts
├── apps/
│   └── frontend/                     # React 19 + Vite + R3F
│       ├── package.json
│       ├── vite.config.ts
│       ├── index.html
│       └── src/
│           ├── main.tsx
│           ├── app.tsx
│           ├── store.ts              # Zustand, hält Scene + Auswahl
│           ├── components/
│           │   ├── viewer.tsx        # R3F Canvas, rendert Szenengraph
│           │   ├── part-node.tsx     # ein glTF-Bauteil im 3D
│           │   ├── catalog-panel.tsx # Bauteilliste
│           │   └── bom-panel.tsx     # Live-Stückliste, bidirektionales Highlight
│           └── assets/ -> symlink/copy aus catalog/dist
├── pipeline/                         # Python STEP→glTF
│   ├── pyproject.toml
│   ├── convert_step.py
│   └── tests/
│       └── test_convert_step.py
├── catalog/
│   ├── schema.json                   # JSON-Schema für Bauteil-Definitionen
│   ├── source/                       # STEP von Steffen (gitignored, real)
│   ├── parts/                        # part-<id>.json + fangpunkt-sidecars (committed)
│   └── dist/                         # generierte .glb (gitignored)
└── backend/                          # FastAPI-Stub (Export Phase 2)
    ├── pyproject.toml
    └── app/
        ├── main.py
        └── tests/
            └── test_health.py
```

---

### Task 1: Monorepo-Scaffolding

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `packages/engine/package.json`, `packages/engine/tsconfig.json`, `packages/engine/vitest.config.ts`, `.nvmrc`

**Interfaces:**
- Produces: pnpm-Workspace mit Paket `@bk/engine`; `pnpm -C packages/engine test` läuft (0 Tests, grün).

- [ ] **Step 1: Root-Workspace anlegen**

`pnpm-workspace.yaml`:
```yaml
packages:
  - "packages/*"
  - "apps/*"
```

`package.json`:
```json
{
  "name": "baukasten-konfigurator",
  "private": true,
  "packageManager": "pnpm@9.12.0",
  "engines": { "node": ">=22" }
}
```

`.nvmrc`:
```
22
```

- [ ] **Step 2: Engine-Paket anlegen**

`packages/engine/package.json`:
```json
{
  "name": "@bk/engine",
  "version": "0.0.0",
  "type": "module",
  "main": "src/index.ts",
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "vitest": "^2.1.0"
  }
}
```

`packages/engine/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

`packages/engine/vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { globals: false } });
```

- [ ] **Step 3: Installieren und leeren Testlauf verifizieren**

Run: `pnpm install && pnpm -C packages/engine test`
Expected: Vitest läuft, „No test files found" (Exit 0 ist ok) — Toolchain steht.

- [ ] **Step 4: Commit**

```bash
git add package.json pnpm-workspace.yaml .nvmrc packages/engine
git commit -m "chore: pnpm workspace + engine package scaffold"
```

---

### Task 2: Engine-Datenmodell + leere Szene

**Files:**
- Create: `packages/engine/src/types.ts`, `packages/engine/src/scene.ts`, `packages/engine/src/index.ts`, `packages/engine/src/__tests__/scene.test.ts`

**Interfaces:**
- Produces:
  - Types `Vec3 = [number,number,number]`, `Axis = "x"|"y"|"z"`
  - `Fangpunkt { id: string; position: Vec3; axis: Axis; kind: "profile-end"|"nut"|"module-mount"|"center" }`
  - `BomLine { artikelnr: string; benennung: string; menge: number; laenge_mm: number | null; gewicht_g: number }`
  - `CatalogPart { id: string; artikelnr: string; benennung: string; gewicht_g: number; gewicht_g_per_mm: number | null; mesh: string; thumbnail: string | null; fangpunkte: Fangpunkt[]; parametric: { axis: Axis; min_mm: number; max_mm: number; default_mm: number } | null; bom: BomLine[] }`
  - `SceneNode { nodeId: string; partId: string; position: Vec3; rotation: Vec3; length_mm: number | null; parentNodeId: string | null; parentFangpunktId: string | null; ownFangpunktId: string | null }`
  - `Scene { nodes: SceneNode[] }`
  - `createScene(): Scene`

- [ ] **Step 1: Failing test schreiben**

`packages/engine/src/__tests__/scene.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { createScene } from "../scene";

describe("createScene", () => {
  it("returns an empty scene with no nodes", () => {
    const scene = createScene();
    expect(scene.nodes).toEqual([]);
  });
});
```

- [ ] **Step 2: Test laufen lassen, Fehlschlag prüfen**

Run: `pnpm -C packages/engine test`
Expected: FAIL — `Cannot find module "../scene"`.

- [ ] **Step 3: Types + createScene implementieren**

`packages/engine/src/types.ts`:
```ts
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
```

`packages/engine/src/scene.ts`:
```ts
import type { Scene } from "./types";

export function createScene(): Scene {
  return { nodes: [] };
}
```

`packages/engine/src/index.ts`:
```ts
export * from "./types";
export * from "./scene";
```

- [ ] **Step 4: Test laufen lassen, Erfolg prüfen**

Run: `pnpm -C packages/engine test`
Expected: PASS (1 Test).

- [ ] **Step 5: Commit**

```bash
git add packages/engine/src
git commit -m "feat(engine): data model + createScene"
```

---

### Task 3: Teil frei hinzufügen + Stückliste fester Teile

**Files:**
- Modify: `packages/engine/src/scene.ts`
- Create: `packages/engine/src/bom.ts`, `packages/engine/src/__tests__/bom.test.ts`
- Modify: `packages/engine/src/index.ts`

**Interfaces:**
- Consumes: `Scene`, `SceneNode`, `CatalogPart`, `BomLine`, `createScene` (Task 2).
- Produces:
  - `addPart(scene: Scene, partId: string, opts?: { nodeId?: string; position?: Vec3; length_mm?: number }): Scene` — fügt freistehenden Knoten hinzu, ohne Mutation des Inputs (gibt neue Scene zurück). `nodeId` default = `"n" + (scene.nodes.length + 1)`.
  - `computeBom(scene: Scene, catalog: Record<string, CatalogPart>): BomLine[]` — aggregiert Stücklisten. Für feste Teile: emittiert die `part.bom`-Zeilen × Knotenanzahl; identische Zeilen (gleiche `artikelnr` + `laenge_mm`) werden zu einer Zeile mit summierter `menge`/`gewicht_g` zusammengefasst. Sortiert nach `artikelnr`.

- [ ] **Step 1: Failing test für addPart schreiben**

In `packages/engine/src/__tests__/scene.test.ts` ergänzen:
```ts
import { createScene, addPart } from "../scene";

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
```

- [ ] **Step 2: Failing test für computeBom (feste Teile) schreiben**

`packages/engine/src/__tests__/bom.test.ts`:
```ts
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
```

- [ ] **Step 3: Tests laufen lassen, Fehlschlag prüfen**

Run: `pnpm -C packages/engine test`
Expected: FAIL — `addPart`/`computeBom` nicht exportiert.

- [ ] **Step 4: addPart implementieren**

In `packages/engine/src/scene.ts` ergänzen:
```ts
import type { Scene, Vec3 } from "./types";

export function addPart(
  scene: Scene,
  partId: string,
  opts: { nodeId?: string; position?: Vec3; length_mm?: number } = {},
): Scene {
  const nodeId = opts.nodeId ?? `n${scene.nodes.length + 1}`;
  const node = {
    nodeId,
    partId,
    position: opts.position ?? ([0, 0, 0] as Vec3),
    rotation: [0, 0, 0] as Vec3,
    length_mm: opts.length_mm ?? null,
    parentNodeId: null,
    parentFangpunktId: null,
    ownFangpunktId: null,
  };
  return { nodes: [...scene.nodes, node] };
}
```

- [ ] **Step 5: computeBom implementieren**

`packages/engine/src/bom.ts`:
```ts
import type { Scene, CatalogPart, BomLine } from "./types";

export function computeBom(scene: Scene, catalog: Record<string, CatalogPart>): BomLine[] {
  const acc = new Map<string, BomLine>();
  for (const node of scene.nodes) {
    const part = catalog[node.partId];
    if (!part) continue;
    for (const line of part.bom) {
      const key = `${line.artikelnr}|${line.laenge_mm ?? ""}`;
      const existing = acc.get(key);
      if (existing) {
        existing.menge += line.menge;
        existing.gewicht_g += line.gewicht_g;
      } else {
        acc.set(key, { ...line });
      }
    }
  }
  return [...acc.values()].sort((a, b) => a.artikelnr.localeCompare(b.artikelnr));
}
```

Add to `packages/engine/src/index.ts`:
```ts
export * from "./bom";
```

- [ ] **Step 6: Tests laufen lassen, Erfolg prüfen**

Run: `pnpm -C packages/engine test`
Expected: PASS (3 Tests).

- [ ] **Step 7: Commit**

```bash
git add packages/engine/src
git commit -m "feat(engine): addPart + computeBom for fixed parts"
```

---

### Task 4: Parametrische Profile in der Stückliste

**Files:**
- Modify: `packages/engine/src/bom.ts`, `packages/engine/src/__tests__/bom.test.ts`

**Interfaces:**
- Consumes: `computeBom`, `CatalogPart`, `addPart` (Task 3).
- Produces: `computeBom` behandelt parametrische Teile — ein Knoten mit `length_mm` und Part mit `parametric != null` + `gewicht_g_per_mm`: emittiert eine BomLine mit `laenge_mm = node.length_mm`, `gewicht_g = round(gewicht_g_per_mm * length_mm)`. Profile gleicher Länge werden zusammengefasst, unterschiedliche Längen bleiben getrennte Zeilen.

- [ ] **Step 1: Failing test schreiben**

In `packages/engine/src/__tests__/bom.test.ts` ergänzen:
```ts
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
```

- [ ] **Step 2: Test laufen lassen, Fehlschlag prüfen**

Run: `pnpm -C packages/engine test`
Expected: FAIL — parametrische Längen werden noch nicht berücksichtigt (gewicht_g = 0).

- [ ] **Step 3: computeBom erweitern**

`packages/engine/src/bom.ts` ersetzen durch:
```ts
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
```

- [ ] **Step 4: Tests laufen lassen, Erfolg prüfen**

Run: `pnpm -C packages/engine test`
Expected: PASS (4 Tests).

- [ ] **Step 5: Commit**

```bash
git add packages/engine/src
git commit -m "feat(engine): parametric profile weight in BOM"
```

---

### Task 5: Fangpunkt-Snap-Platzierung

**Files:**
- Modify: `packages/engine/src/scene.ts`, `packages/engine/src/__tests__/scene.test.ts`

**Interfaces:**
- Consumes: `Scene`, `CatalogPart`, `Fangpunkt`, `addPart` (Tasks 2-3).
- Produces:
  - `snapPart(scene: Scene, catalog: Record<string, CatalogPart>, parent: { nodeId: string; fangpunktId: string }, child: { partId: string; fangpunktId: string; nodeId?: string; length_mm?: number }): Scene`
  - Berechnet die Kind-`position` so, dass die Welt-Position des Kind-Fangpunkts mit der Welt-Position des Eltern-Fangpunkts zusammenfällt (rein translatorisch in Phase 1; Rotation = `[0,0,0]`). Welt-Position eines Fangpunkts = Knoten-`position` + Fangpunkt-`position` (lokal). Setzt `parentNodeId`, `parentFangpunktId`, `ownFangpunktId`. Wirft `Error("unknown parent node")` / `Error("unknown fangpunkt")` bei ungültigen IDs.

- [ ] **Step 1: Failing test schreiben**

In `packages/engine/src/__tests__/scene.test.ts` ergänzen:
```ts
import { snapPart } from "../scene";
import type { CatalogPart } from "../types";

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

    // Eltern-Fangpunkt Welt: [5+100, 5+200, 5+0] = [105, 205, 5]
    // Kind soll so liegen, dass [pos + [10,0,0]] == [105,205,5] => pos = [95,205,5]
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
```

- [ ] **Step 2: Test laufen lassen, Fehlschlag prüfen**

Run: `pnpm -C packages/engine test`
Expected: FAIL — `snapPart` nicht exportiert.

- [ ] **Step 3: snapPart implementieren**

In `packages/engine/src/scene.ts` ergänzen:
```ts
import type { CatalogPart, Vec3 } from "./types";

function worldFangpunkt(nodePos: Vec3, local: Vec3): Vec3 {
  return [nodePos[0] + local[0], nodePos[1] + local[1], nodePos[2] + local[2]];
}

export function snapPart(
  scene: Scene,
  catalog: Record<string, CatalogPart>,
  parent: { nodeId: string; fangpunktId: string },
  child: { partId: string; fangpunktId: string; nodeId?: string; length_mm?: number },
): Scene {
  const parentNode = scene.nodes.find((n) => n.nodeId === parent.nodeId);
  if (!parentNode) throw new Error("unknown parent node");
  const parentPart = catalog[parentNode.partId];
  const parentFp = parentPart?.fangpunkte.find((f) => f.id === parent.fangpunktId);
  if (!parentFp) throw new Error("unknown fangpunkt");

  const childPart = catalog[child.partId];
  const childFp = childPart?.fangpunkte.find((f) => f.id === child.fangpunktId);
  if (!childFp) throw new Error("unknown fangpunkt");

  const target = worldFangpunkt(parentNode.position, parentFp.position);
  const position: Vec3 = [
    target[0] - childFp.position[0],
    target[1] - childFp.position[1],
    target[2] - childFp.position[2],
  ];

  const nodeId = child.nodeId ?? `n${scene.nodes.length + 1}`;
  const node = {
    nodeId,
    partId: child.partId,
    position,
    rotation: [0, 0, 0] as Vec3,
    length_mm: child.length_mm ?? null,
    parentNodeId: parent.nodeId,
    parentFangpunktId: parent.fangpunktId,
    ownFangpunktId: child.fangpunktId,
  };
  return { nodes: [...scene.nodes, node] };
}
```

- [ ] **Step 4: Tests laufen lassen, Erfolg prüfen**

Run: `pnpm -C packages/engine test`
Expected: PASS (6 Tests).

- [ ] **Step 5: Commit**

```bash
git add packages/engine/src
git commit -m "feat(engine): fangpunkt snap placement (translation-only)"
```

---

### Task 6: STEP→glTF-Pipeline

**Files:**
- Create: `pipeline/pyproject.toml`, `pipeline/convert_step.py`, `pipeline/tests/test_convert_step.py`, `catalog/source/.gitkeep`, `catalog/dist/.gitkeep`
- Modify: `.gitignore` (bereits `*.glb`, `*.step` → `catalog/source/` + `catalog/dist/` ergänzen)

**Interfaces:**
- Produces: CLI `python pipeline/convert_step.py <input.step> <output.glb>` — konvertiert STEP zu Draco-komprimiertem glTF-Binary; legt Datei an, gibt Pfad auf stdout aus, Exit 0. Bei fehlender Eingabe Exit 2 mit Fehlermeldung auf stderr.

> Hinweis: `trimesh` lädt STEP über die mitgelieferte OCCT-Bindung (`cascadio`/`pythonocc`). Falls im Ziel-Env STEP-Load fehlschlägt, ist der dokumentierte Fallback `cascadio.step_to_glb` direkt (siehe RESEARCH.md §2). Draco-Kompression via `gltf-transform` als separater npm-Schritt ODER `trimesh`-Export ohne Draco in Phase 1 (Kompression ist Optimierung, nicht Funktionsblocker).

- [ ] **Step 1: pyproject + Abhängigkeiten anlegen**

`pipeline/pyproject.toml`:
```toml
[project]
name = "bk-pipeline"
version = "0.0.0"
requires-python = ">=3.12"
dependencies = ["trimesh>=4.5", "cascadio>=0.0.8", "numpy>=2.0"]

[dependency-groups]
dev = ["pytest>=8.3"]
```

- [ ] **Step 2: Failing test schreiben**

`pipeline/tests/test_convert_step.py`:
```python
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def test_missing_input_exits_2(tmp_path):
    out = tmp_path / "x.glb"
    r = subprocess.run(
        [sys.executable, str(ROOT / "convert_step.py"), str(tmp_path / "nope.step"), str(out)],
        capture_output=True, text=True,
    )
    assert r.returncode == 2
    assert "not found" in r.stderr.lower()

def test_converts_fixture_step_to_glb(tmp_path):
    # Fixture: erstes reales Grundmodul-STEP von Steffen unter catalog/source/_fixture.step ablegen.
    fixture = ROOT.parent / "catalog" / "source" / "_fixture.step"
    if not fixture.exists():
        import pytest
        pytest.skip("Fixture-STEP fehlt — Steffen liefert catalog/source/_fixture.step")
    out = tmp_path / "fixture.glb"
    r = subprocess.run(
        [sys.executable, str(ROOT / "convert_step.py"), str(fixture), str(out)],
        capture_output=True, text=True,
    )
    assert r.returncode == 0, r.stderr
    assert out.exists() and out.stat().st_size > 0
```

- [ ] **Step 3: Tests laufen lassen, Fehlschlag prüfen**

Run: `cd pipeline && uv run pytest -q` (oder `pytest -q` in venv)
Expected: FAIL — `convert_step.py` existiert nicht.

- [ ] **Step 4: convert_step.py implementieren**

`pipeline/convert_step.py`:
```python
#!/usr/bin/env python3
"""STEP → glTF (.glb) Konverter.

Usage: python convert_step.py <input.step> <output.glb>
"""
import sys
from pathlib import Path
import trimesh


def convert(inp: Path, out: Path) -> Path:
    if not inp.exists():
        print(f"input not found: {inp}", file=sys.stderr)
        raise SystemExit(2)
    scene = trimesh.load(inp, force="scene")
    out.parent.mkdir(parents=True, exist_ok=True)
    scene.export(out)  # .glb aus Endung abgeleitet
    return out


def main() -> None:
    if len(sys.argv) != 3:
        print("usage: convert_step.py <input.step> <output.glb>", file=sys.stderr)
        raise SystemExit(2)
    out = convert(Path(sys.argv[1]), Path(sys.argv[2]))
    print(out)


if __name__ == "__main__":
    main()
```

- [ ] **Step 5: Tests laufen lassen, Erfolg prüfen**

Run: `cd pipeline && uv run pytest -q`
Expected: PASS (1 Test grün, 1 ggf. skipped bis Fixture da ist).

- [ ] **Step 6: .gitignore ergänzen + Commit**

`.gitignore` ergänzen:
```
catalog/source/
catalog/dist/
!catalog/source/.gitkeep
!catalog/dist/.gitkeep
```

```bash
git add pipeline catalog/source/.gitkeep catalog/dist/.gitkeep .gitignore
git commit -m "feat(pipeline): STEP to glTF converter + tests"
```

---

### Task 7: Katalog-Schema + erstes echtes Grundmodul

**Files:**
- Create: `catalog/schema.json`, `catalog/parts/grundmodul-lr2.json`
- Requires (von Steffen): `catalog/source/grundmodul-lr2.step` → über Pipeline zu `catalog/dist/grundmodul-lr2.glb`

**Interfaces:**
- Consumes: `CatalogPart`-Shape (Task 2), Pipeline (Task 6).
- Produces: validierte Bauteil-Definition `grundmodul-lr2.json` mit echten Katalogdaten (Artikelnr, Benennung, Gewicht aus MiniTec-Katalog) + manuell annotierten Fangpunkten (Welt-relativ zur glTF-Geometrie).

> **Gate / Steffen-Input:** Diese Task braucht (a) das STEP des Grundmoduls LR2 aus iCAD und (b) die Katalog-Stammdaten (Artikelnr, Gewicht). Fangpunkte werden in Phase 1 **manuell** annotiert (Position aus der Geometrie ablesen) — die automatische Ableitung ist ein Phase-2-Thema (RESEARCH.md §Hauptrisiko).

- [ ] **Step 1: JSON-Schema schreiben**

`catalog/schema.json` (Auszug, spiegelt `CatalogPart`):
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "CatalogPart",
  "type": "object",
  "required": ["id", "artikelnr", "benennung", "gewicht_g", "mesh", "fangpunkte", "bom"],
  "properties": {
    "id": { "type": "string" },
    "artikelnr": { "type": "string" },
    "benennung": { "type": "string" },
    "gewicht_g": { "type": "number" },
    "gewicht_g_per_mm": { "type": ["number", "null"] },
    "mesh": { "type": "string" },
    "thumbnail": { "type": ["string", "null"] },
    "parametric": { "type": ["object", "null"] },
    "fangpunkte": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "position", "axis", "kind"],
        "properties": {
          "id": { "type": "string" },
          "position": { "type": "array", "items": { "type": "number" }, "minItems": 3, "maxItems": 3 },
          "axis": { "enum": ["x", "y", "z"] },
          "kind": { "enum": ["profile-end", "nut", "module-mount", "center"] }
        }
      }
    },
    "bom": { "type": "array" }
  }
}
```

- [ ] **Step 2: STEP konvertieren (manuell, mit Steffens Datei)**

Run: `python pipeline/convert_step.py catalog/source/grundmodul-lr2.step catalog/dist/grundmodul-lr2.glb`
Expected: Pfad auf stdout, `.glb` existiert. glb in three.js-Viewer (drei `gltfjsx` o. https://gltf.report) kurz visuell prüfen.

- [ ] **Step 3: Bauteil-JSON schreiben**

`catalog/parts/grundmodul-lr2.json` (Werte aus Katalog + abgelesenen Fangpunkten — Beispielstruktur, reale Zahlen einsetzen):
```json
{
  "id": "grundmodul-lr2",
  "artikelnr": "29.08.0001",
  "benennung": "Rollcontainer Grundmodul LR2",
  "gewicht_g": 18000,
  "gewicht_g_per_mm": null,
  "mesh": "dist/grundmodul-lr2.glb",
  "thumbnail": null,
  "parametric": null,
  "fangpunkte": [
    { "id": "top-front-left",  "position": [0, 600, 0],    "axis": "z", "kind": "module-mount" },
    { "id": "top-front-right", "position": [400, 600, 0],  "axis": "z", "kind": "module-mount" },
    { "id": "top-rear-left",   "position": [0, 600, 1200], "axis": "z", "kind": "module-mount" },
    { "id": "top-rear-right",  "position": [400, 600, 1200],"axis": "z","kind": "module-mount" }
  ],
  "bom": [
    { "artikelnr": "29.08.0001", "benennung": "Rollcontainer Grundmodul LR2", "menge": 1, "laenge_mm": null, "gewicht_g": 18000 }
  ]
}
```

- [ ] **Step 4: Validierung gegen Schema (Smoke)**

Run: `npx ajv-cli validate -s catalog/schema.json -d catalog/parts/grundmodul-lr2.json`
Expected: `valid`.

- [ ] **Step 5: Commit**

```bash
git add catalog/schema.json catalog/parts/grundmodul-lr2.json
git commit -m "feat(catalog): schema + Grundmodul LR2 definition"
```

---

### Task 8: Frontend — R3F-Viewer rendert Szenengraph

**Files:**
- Create: `apps/frontend/package.json`, `apps/frontend/vite.config.ts`, `apps/frontend/index.html`, `apps/frontend/src/main.tsx`, `apps/frontend/src/app.tsx`, `apps/frontend/src/store.ts`, `apps/frontend/src/components/viewer.tsx`, `apps/frontend/src/components/part-node.tsx`

**Interfaces:**
- Consumes: `@bk/engine` (`Scene`, `createScene`, `addPart`, `CatalogPart`), glTF aus `catalog/dist`.
- Produces: Vite-App, die das Grundmodul-glTF lädt und an der Knoten-`position` rendert. Zustand-Store hält `scene` + `catalog`.

> Diese Task ist **integrations-verifiziert** (Browser), nicht unit-TDD — Verifikation via `webapp-testing`-Skill (Screenshot + DOM-Check). Engine-Logik ist bereits in Tasks 2-5 getestet.

- [ ] **Step 1: Vite-App scaffolden**

`apps/frontend/package.json`:
```json
{
  "name": "@bk/frontend",
  "private": true,
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview" },
  "dependencies": {
    "@bk/engine": "workspace:*",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "three": "^0.171.0",
    "@react-three/fiber": "^9.0.0",
    "@react-three/drei": "^10.0.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": { "@vitejs/plugin-react": "^4.3.0", "vite": "^6.0.0", "typescript": "^5.6.0" }
}
```

`apps/frontend/vite.config.ts`:
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  server: { port: 3046 },
  publicDir: "../../catalog",
});
```

`apps/frontend/index.html`:
```html
<!doctype html>
<html lang="de"><head><meta charset="utf-8" /><title>Baukasten-Konfigurator</title></head>
<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>
```

- [ ] **Step 2: Store + Einstieg**

`apps/frontend/src/store.ts`:
```ts
import { create } from "zustand";
import { createScene, addPart, type Scene, type CatalogPart } from "@bk/engine";

interface State {
  scene: Scene;
  catalog: Record<string, CatalogPart>;
  selectedNodeId: string | null;
  setCatalog: (c: Record<string, CatalogPart>) => void;
  place: (partId: string) => void;
  select: (nodeId: string | null) => void;
}

export const useStore = create<State>((set) => ({
  scene: createScene(),
  catalog: {},
  selectedNodeId: null,
  setCatalog: (catalog) => set({ catalog }),
  place: (partId) => set((s) => ({ scene: addPart(s.scene, partId) })),
  select: (selectedNodeId) => set({ selectedNodeId }),
}));
```

`apps/frontend/src/main.tsx`:
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
```

`apps/frontend/src/app.tsx`:
```tsx
import { useEffect } from "react";
import { useStore } from "./store";
import { Viewer } from "./components/viewer";

export function App() {
  const setCatalog = useStore((s) => s.setCatalog);
  const place = useStore((s) => s.place);

  useEffect(() => {
    fetch("/parts/grundmodul-lr2.json")
      .then((r) => r.json())
      .then((part) => {
        setCatalog({ [part.id]: part });
        place(part.id);
      });
  }, [setCatalog, place]);

  return (
    <div style={{ height: "100vh", display: "grid", gridTemplateColumns: "1fr 360px" }}>
      <Viewer />
      <aside style={{ borderLeft: "1px solid #ddd" }}>Stückliste folgt (Task 9)</aside>
    </div>
  );
}
```

- [ ] **Step 3: Viewer + Part-Node**

`apps/frontend/src/components/part-node.tsx`:
```tsx
import { useGLTF } from "@react-three/drei";
import type { SceneNode, CatalogPart } from "@bk/engine";

export function PartNode({ node, part }: { node: SceneNode; part: CatalogPart }) {
  const { scene } = useGLTF(`/${part.mesh}`);
  return <primitive object={scene.clone()} position={node.position} />;
}
useGLTF.preload("/dist/grundmodul-lr2.glb");
```

`apps/frontend/src/components/viewer.tsx`:
```tsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Grid } from "@react-three/drei";
import { Suspense } from "react";
import { useStore } from "../store";
import { PartNode } from "./part-node";

export function Viewer() {
  const scene = useStore((s) => s.scene);
  const catalog = useStore((s) => s.catalog);
  return (
    <Canvas camera={{ position: [1500, 1500, 1500], fov: 45, far: 20000 }}>
      <Suspense fallback={null}>
        <Environment preset="warehouse" />
        <Grid args={[10000, 10000]} cellSize={100} sectionSize={1000} infiniteGrid />
        {scene.nodes.map((n) => {
          const part = catalog[n.partId];
          return part ? <PartNode key={n.nodeId} node={n} part={part} /> : null;
        })}
        <OrbitControls makeDefault target={[200, 300, 600]} />
      </Suspense>
    </Canvas>
  );
}
```

- [ ] **Step 4: App starten und verifizieren (webapp-testing-Skill)**

Run: `pnpm install && pnpm -C apps/frontend dev`
Verify: Browser auf `http://localhost:3046` — Grundmodul-Mesh ist sichtbar, per Maus orbitierbar. Screenshot via webapp-testing-Skill, sichtprüfen, dass Geometrie geladen ist.

- [ ] **Step 5: Commit**

```bash
git add apps/frontend
git commit -m "feat(frontend): R3F viewer renders scene graph from engine"
```

---

### Task 9: Frontend — Katalog-Panel, Snap-Platzierung, Live-Stückliste

**Files:**
- Create: `apps/frontend/src/components/catalog-panel.tsx`, `apps/frontend/src/components/bom-panel.tsx`
- Modify: `apps/frontend/src/app.tsx`, `apps/frontend/src/store.ts`

**Interfaces:**
- Consumes: `@bk/engine` (`computeBom`, `snapPart`), Store (Task 8).
- Produces: Katalog-Panel (klick → Teil snappt an gewählten Fangpunkt des Grundmoduls), BOM-Panel (zeigt `computeBom`, Hover über Zeile → Highlight des Knotens im 3D, Klick im 3D → Zeile markiert).

> Integrations-verifiziert (webapp-testing). Die BOM-/Snap-Logik selbst ist in Engine-Tests abgesichert; hier wird nur die UI-Verdrahtung geprüft.

- [ ] **Step 1: Store um snap + BOM erweitern**

In `apps/frontend/src/store.ts` ergänzen:
```ts
import { snapPart, computeBom, type BomLine } from "@bk/engine";

// in interface State ergänzen:
//   snap: (parentNodeId: string, parentFp: string, partId: string, childFp: string) => void;
//   bom: () => BomLine[];

// im create-Body ergänzen:
snap: (parentNodeId, parentFp, partId, childFp) =>
  set((s) => ({
    scene: snapPart(s.scene, s.catalog, { nodeId: parentNodeId, fangpunktId: parentFp }, { partId, fangpunktId: childFp }),
  })),
bom: () => {
  const s = useStore.getState();
  return computeBom(s.scene, s.catalog);
},
```

- [ ] **Step 2: BOM-Panel**

`apps/frontend/src/components/bom-panel.tsx`:
```tsx
import { useStore } from "../store";

export function BomPanel() {
  const bom = useStore((s) => s.bom)();
  return (
    <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
      <thead><tr><th>Pos</th><th>Artikel</th><th>Benennung</th><th>Länge</th><th>St.</th><th>Gew. g</th></tr></thead>
      <tbody>
        {bom.map((l, i) => (
          <tr key={`${l.artikelnr}-${l.laenge_mm ?? "x"}`}>
            <td>{i + 1}</td><td>{l.artikelnr}</td><td>{l.benennung}</td>
            <td>{l.laenge_mm ?? "—"}</td><td>{l.menge}</td><td>{l.gewicht_g}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 3: Katalog-Panel (Snap-Auslöser)**

`apps/frontend/src/components/catalog-panel.tsx`:
```tsx
import { useStore } from "../store";

// Phase 1: ein Anbauteil (Boden-/Deckelplatte) als zweite Katalog-JSON laden;
// klick snappt es an "top-front-left" des Grundmodul-Knotens "n1".
export function CatalogPanel() {
  const snap = useStore((s) => s.snap);
  const catalog = useStore((s) => s.catalog);
  return (
    <div style={{ padding: 8 }}>
      <h3>Anbauteile</h3>
      {Object.values(catalog)
        .filter((p) => p.id !== "grundmodul-lr2")
        .map((p) => (
          <button key={p.id} onClick={() => snap("n1", "top-front-left", p.id, p.fangpunkte[0]!.id)}>
            + {p.benennung}
          </button>
        ))}
    </div>
  );
}
```

- [ ] **Step 4: App verdrahten**

In `apps/frontend/src/app.tsx` die `aside` ersetzen durch:
```tsx
<aside style={{ borderLeft: "1px solid #ddd", overflow: "auto" }}>
  <CatalogPanel />
  <BomPanel />
</aside>
```
und Imports + zweites Teil laden (`/parts/bodenplatte.json` analog Task 7, von Steffen).

- [ ] **Step 5: Verifizieren (webapp-testing)**

Run: `pnpm -C apps/frontend dev`
Verify: „+ Bodenplatte" klicken → Platte erscheint an der richtigen Ecke des Grundmoduls, BOM-Zeile für die Platte kommt dazu. Screenshot + DOM-Check (`bom`-Tabelle hat 2 Zeilen).

- [ ] **Step 6: Commit**

```bash
git add apps/frontend
git commit -m "feat(frontend): catalog panel, snap placement, live BOM"
```

---

### Task 10: Backend-Stub (FastAPI) — Szenengraph-Empfang

**Files:**
- Create: `backend/pyproject.toml`, `backend/app/main.py`, `backend/app/tests/test_health.py`

**Interfaces:**
- Produces: FastAPI mit `GET /health` → `{"status":"ok"}` und `POST /scene` → nimmt Szenengraph-JSON, gibt Knotenanzahl zurück. **STEP-Export (pythonocc) ist Phase 2** — dieser Stub zementiert nur den Vertrag „Frontend schickt Szenengraph, Server verarbeitet ihn" (nicht das Mesh).

- [ ] **Step 1: pyproject**

`backend/pyproject.toml`:
```toml
[project]
name = "bk-backend"
version = "0.0.0"
requires-python = ">=3.12"
dependencies = ["fastapi>=0.115", "uvicorn>=0.32", "pydantic>=2.9"]

[dependency-groups]
dev = ["pytest>=8.3", "httpx>=0.27"]
```

- [ ] **Step 2: Failing test**

`backend/app/tests/test_health.py`:
```python
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}

def test_scene_returns_node_count():
    r = client.post("/scene", json={"nodes": [{"nodeId": "n1", "partId": "grundmodul-lr2",
        "position": [0,0,0], "rotation": [0,0,0], "length_mm": None,
        "parentNodeId": None, "parentFangpunktId": None, "ownFangpunktId": None}]})
    assert r.status_code == 200
    assert r.json() == {"nodeCount": 1}
```

- [ ] **Step 3: Test laufen lassen, Fehlschlag prüfen**

Run: `cd backend && uv run pytest -q`
Expected: FAIL — `app.main` existiert nicht.

- [ ] **Step 4: main.py implementieren**

`backend/app/main.py`:
```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Baukasten-Konfigurator API")


class SceneNode(BaseModel):
    nodeId: str
    partId: str
    position: list[float]
    rotation: list[float]
    length_mm: float | None
    parentNodeId: str | None
    parentFangpunktId: str | None
    ownFangpunktId: str | None


class Scene(BaseModel):
    nodes: list[SceneNode]


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/scene")
def receive_scene(scene: Scene) -> dict[str, int]:
    # Phase 2: hier entsteht STEP/PDF via pythonocc aus dem Szenengraph (NICHT aus Mesh).
    return {"nodeCount": len(scene.nodes)}
```

`backend/app/__init__.py` und `backend/app/tests/__init__.py`: leer anlegen.

- [ ] **Step 5: Test laufen lassen, Erfolg prüfen**

Run: `cd backend && uv run pytest -q`
Expected: PASS (2 Tests).

- [ ] **Step 6: Commit**

```bash
git add backend
git commit -m "feat(backend): FastAPI stub — health + scene receive (export Phase 2)"
```

---

## Definition of Done (Phase 1)

- `pnpm -C packages/engine test` grün (6+ Tests): Datenmodell, addPart, BOM fest + parametrisch, Snap.
- `cd pipeline && pytest` grün: STEP→glTF konvertiert ein reales Modul.
- `cd backend && pytest` grün: Health + Scene-Empfang.
- Frontend zeigt das Grundmodul, ein Anbauteil snappt korrekt drauf, BOM aktualisiert live.
- Alles committet, auf `main` gepusht (auf Ansage).

## Nicht in Phase 1 (Roadmap)
- STEP/PDF-Export server-seitig (pythonocc) aus dem Szenengraph — **Phase 2**.
- Restliche 3 Grundmodule + voller Anbau-/Aufbauteile-Katalog (Kastenaufbauten, Gitterbox, Lagerungsschienen, Zubehör) — **Phase 2** (Katalog-Bulk via Pipeline + Schema).
- Parametrisches Grundmodul (Sonderlänge-Differentiator) — **Entscheidung offen** (Spec §8), frühestens nach Walking Skeleton.
- Rotation/Achsen-Ausrichtung beim Snap, Fangpunkt-Auto-Ableitung, Transparenz, RFQ-an-Fachhändler, White-Label-Theming, Durchbiegung — **spätere Phasen**.

## Offene Punkte vor Start (Steffen)
1. **STEP-Dateien:** Grundmodul LR2 + ein Anbauteil (Boden-/Deckelplatte) aus iCAD als STEP → `catalog/source/`.
2. **Katalog-Stammdaten:** Artikelnr + Gewicht der beiden Teile.
3. **Ports** FE 3046 / BE 8046 in `PORT-REGISTRY.md` bestätigen/ändern.
