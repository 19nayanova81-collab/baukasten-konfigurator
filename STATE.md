# STATE.md — Baukasten-Konfigurator

> Aktueller Projektstatus + Architektur-Entscheidungen. Laufend aktualisieren (nicht nur am Projektende).
> **Stand: 2026-06-28 — Phase 1 Walking Skeleton ~70%, STEP-Daten verfügbar**

---

## Aktuelle Phase
**Modul 1 (Rollcontainer) — Phase 1 Walking Skeleton aktiv.** Tasks 1–6 implementiert, Engine läuft (6/6 Tests grün), Pipeline konvertiert STEP→glTF. Steffen hat 15 STEP-Dateien geliefert (CADClick-Export).

**Offen vor Task 7 (Katalog):** Artikelnummer-Namenskonvention klären — die Dateienamen haben nachgestellte Zahlen (z.B. `21_1029_1_5` = Artikel 21.1029/1 plus was?).

## Abgeschlossen
- **Recherche (3 Web-Agenten):** Markt/Wettbewerb, technische Machbarkeit, MiniTec-Ist-Stand → verdichtet in `docs/research/RESEARCH.md`.
- **Seminar-Analyse:** 4 iCAD-Transkripte (Whisper) volltextlich extrahiert.
- **Strategische Festlegung (Steffen):** StS-Produkt, white-label, MiniTec = erster Showcase. **Eigenbau, nichts gekauft.**
- **Modul-Reihenfolge (Steffen):** 1) Rollcontainer → 2) Einhausung mit Hubtüren.
- **Modul-1-Spec** geschrieben (evidenzbasiert).
- **Phase 1 Tasks 1–6 implementiert:**
  - ✅ Task 1: Monorepo-Scaffolding (pnpm workspace, engine package)
  - ✅ Task 2: Engine-Datenmodell (types.ts, createScene)
  - ✅ Task 3: addPart + computeBom (feste Teile)
  - ✅ Task 4: Parametrische Profile in der Stückliste
  - ✅ Task 5: Fangpunkt-Snap-Platzierung (snapPart)
  - ✅ Task 6: STEP→glTF-Pipeline (trimesh+cascadio, 2/2 Tests grün)
- **CAD-Daten von Steffen:** 15 STEP-Dateien (46 MB) → alle erfolgreich zu glTF konvertiert (insg. ~38 MB glTF).
- **STEP-Dateien-Inventar:**

| Datei | Größe (STEP) | Artikel-Nr. | Typ |
|---|---|---|---|
| `29_0874_0_1.stp` | 9.2 MB | 29.0874/0 | ⭐ wahrsch. Rollcontainer-Komplett |
| `29_0815_0_2.stp` | 8.4 MB | 29.0815/0 | Kastenaufbau/Assembly |
| `29_0815_0_3.stp` | 6.6 MB | 29.0815/0 | Kastenaufbau-Variante |
| `21_1029_1_5.stp` | 3.3 MB | 21.1029/1 | Profil (5 Varianten) |
| `21_1029_1_9.stp` | 3.3 MB | 21.1029/1 | Profil |
| `21_1029_1_10.stp` | 3.3 MB | 21.1029/1 | Profil |
| `21_1029_1_11.stp` | 3.3 MB | 21.1029/1 | Profil |
| `21_1029_1_15.stp` | 3.3 MB | 21.1029/1 | Profil |
| `22_1067_2_13.stp` | 1.6 MB | 22.1067/2 | Profil (2 Varianten) |
| `22_1067_2_14.stp` | 1.6 MB | 22.1067/2 | Profil |
| `20_1033_0__RC__6.stp` | 1.0 MB | 20.1033/0 | RC = Rollcontainer |
| `29_0890_0_8.stp` | 0.8 MB | 29.0890/0 | Zubehör |
| `29_0946_0.stp` | 0.3 MB | 29.0946/0 | Kleinteil (MiniTec-Header) |
| `29_0888_0_7.stp` | 0.2 MB | 29.0888/0 | Kleinteil |
| `29_0947_0.step` | 0.2 MB | 29.0947/0 | Kleinteil (MiniTec-Header) |

## Nächste Schritte
1. **Artikelnummer-Namenskonvention klären** (Steffen) — was bedeuten die nachgestellten Zahlen?
2. **Task 7:** Katalog-Schema + erstes echtes Grundmodul-JSON mit Stammdaten
3. **Task 8:** Frontend R3F-Viewer
4. **Task 9:** Katalog-Panel, Snap-Platzierung, Live-Stückliste
5. **Task 10:** Backend-Stub (FastAPI)

## Architektur-Entscheidungen (Kurzlog)
- **Kein CAD-Kernel im Render-Pfad.** Engine isomorph (TS, Browser+Node), Single Source of Truth.
- **Rollcontainer zuerst** — idealer Walking Skeleton.
- **Differentiator:** parametrisches Grundmodul (Sonderlänge).
- **Stack:** R3F/three.js + Draco-glTF (Render); FastAPI + pythonocc (Export); Zustand; React 19/Vite/Tailwind/Radix.
- **Pipeline:** trimesh+cascadio (Python) statt occt-import-js (Node) — bewährt, STEP AP214-kompatibel.

## Rollen
- **Owner:** Steffen. **Koordination/Reporting:** Elara. **Mitentwicklung:** Naya (arbeitet nach AGENTS.md/Spec).

## Bekannte Schulden / Risiken
- Artikelnummer-Mapping noch unvollständig — braucht Steffens Klärung.
- CADClick-STEPs haben anonymisierte Produktnamen (Timestamps statt Artikel-Namen).
- 2 der 15 Dateien (29_0946_0, 29_0947_0) haben echte MiniTec-Metadaten im Header — CADClick hat Produktname entfernt.
- Fangpunkte müssen manuell annotiert werden (Phase 1).

## Infrastruktur-Quickref
- **Repo:** `github.com/sts-change/baukasten-konfigurator` (Branch `main`). Lokal: `~/Documents/Naya/Naya/baukasten-konfigurator/`
- **Engine:** `pnpm -C packages/engine test` — 6/6 grün
- **Pipeline:** `cd pipeline && uv run pytest` — 2/2 grün
- **Ports:** FE 3046 / BE 8046 (Platzhalter)
- **CAD-Quellen:** `~/Documents/Nextcloud/2026-04_Naya/MiniTec Konfigurator/CAD Modelle Feuerwehrtechnik/`