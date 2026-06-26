---
type: app
status: spec
owner: StS
---

# AGENTS.md — Baukasten-Konfigurator

> **Verbindlich** für jeden Agenten (Claude, Codex, Naya, Pi, Hermes …), der in diesem Repo arbeitet. Vorrang vor allgemeinen Richtlinien. Bei Konflikt mit Root-`Projekte/AGENTS.md`: Root gewinnt für Ökosystem-Regeln, diese Datei für Projekt-Spezifika.

## NÄCHSTER SCHRITT (PFLICHT)
Vor JEDER Session: **`STATE.md` lesen** (aktueller Stand) **und** die **Modul-1-Spec** (`docs/superpowers/specs/2026-06-26-modul1-rollcontainer-spec.md`) **und** den **Research-Digest** (`docs/research/RESEARCH.md`). Dann erst arbeiten.

## Projekt-Kontext
| | |
|---|---|
| **Name** | Baukasten-Konfigurator *(Produkt-/Brand-Name offen — Naya-Arbeitstitel „MiniConfig" ist MiniTec-flavoured, white-label braucht neutral)* |
| **Was** | Moderner Web-3D-Konfigurator für Aluprofil-Baukastensysteme. Snap-Point-Montage + parametrische Profile + Live-Stückliste + STEP/PDF-Export im Browser. |
| **Produktthese** | Nicht „iCAD schöner", sondern: **automatisiert die Kognition, die das iCAD dem Nutzer aufbürdet** (Verbinder in STEP, Längenkorrekturen, mitwandernde Bearbeitungen). Siehe Spec §0. |
| **Owner** | StS (Steffen). **White-Label** — IP gehört StS. MiniTec ist **erster Showcase-Brand** (Steffen noch MiniTec-Mitarbeiter). |
| **Status** | **Spec** — kein Code. Heimat `08_labs/`; perspektivisch MK-Modul (DEC-111) wie Kontor. |
| **Stack** | Frontend React 19 + Vite + R3F/three.js. Backend FastAPI + pythonocc (STEP). Engine: regelbasiert, TS, isomorph. Details: Spec §7. |
| **Daten** | MiniTec-Bauteile via TraceParts/3Dfindit (STEP/IGES) → glTF-Pipeline. **NICHT** im Repo. |
| **Ports** | TBD — erst in `Elara Nova/docs/PORT-REGISTRY.md` reservieren. |

## Module (Reihenfolge — nicht vorgreifen)
1. **Modul 1 — Rollcontainer** (aktuell): Snap-Engine + Bibliothek + BOM + Export. De-riskt die Architektur (Rollcontainer ist in iCAD fast nicht-parametrisch → idealer Erstwurf).
2. **Modul 2 — Einhausung mit Hubtüren:** erste echte Feature-Parametrik (variable Grundfläche, Verbinder-Regelwerk, die 3 Automatisierungen der Produktthese).
3. Weitere Konfiguratoren (Linearachse/Förderband/Arbeitsplatz) — Mechanik in RESEARCH.md §4 extrahiert.

## Arbeitsregeln (verbindlich)
- **Spec → Plan → Build.** Neue Features erst über `superpowers:brainstorming` → `superpowers:writing-plans`. Nicht drauflosbauen.
- **TDD (test-first)** für jede Funktion/jeden Bugfix.
- **Kein CAD-Kernel im Render-Pfad.** STEP NIE aus dem Mesh ableiten — immer aus den Parametern (Spec §2). Der gefährlichste Architekturfehler.
- **Engine = isomorph** (gleicher TS-Code Browser + Node). Render- und Export-Modell teilen die Parameter, nicht die Geometrie.
- **Lizenz/IP:** MiniTec-Bauteilgeometrie nur für den Showcase; Engine bleibt brand-neutral/mandantenfähig. Kein MiniTec-Spezifikum hart verdrahten.
- **Secrets:** `.env` ist deny — nie committen. Nur `.env.example`.
- **Kein Doppelbau:** vor Tool-/Skript-Bau `sts-hub/00_Hub/TOOLS.md` prüfen.
- **Commits:** klein, fokussiert. Push/PR nur auf Ansage.

## Reporting-Pflicht
Architektur-Entscheidungen, Bugs, gelöste Probleme, offene Punkte → zurück an Elara/Steffen am Ende jeder Arbeitseinheit. `STATE.md` + `DECISIONS.md` laufend aktuell halten.

## Zentrale Referenzen (Pointer, nicht duplizieren)
- **Tools/Services:** `09_Plattform/sts-hub/00_Hub/TOOLS.md`
- **Ports:** `Elara Nova/docs/PORT-REGISTRY.md`
- **Tech-Stack-Versionen:** `Elara Nova/04_Knowledge/TECHSTACK.md`
- **Brand/CI-Tokens:** `09_Plattform/sts-hub/BRAND.md`
- **Coding-Standards:** `project-starter/CODING.md`
- **UI/UX-Standard:** `Elara Nova/04_Knowledge/UI-UX-Standard.md`
- **Modul-1-Spec:** `docs/superpowers/specs/2026-06-26-modul1-rollcontainer-spec.md`
- **Research-Digest:** `docs/research/RESEARCH.md`
- **Roh-Quellen (Seminare):** `~/Documents/NextCloudStS-Change/Naya/MiniTec-iCAD-Seminare/`
