# Baukasten-Konfigurator

Moderner Web-3D-Konfigurator für Aluprofil-Baukastensysteme. StS-Produkt, white-label — erster Showcase: MiniTec (Rollcontainer für Feuerwehren).

> **Produktthese:** Nicht „mach das iCAD schöner". Sondern: automatisiere die Kognition, die das iCAD dem Nutzer aufbürdet — Profilverbinder fehlen im STEP-Export, Längenkorrekturen werden im Kopf gerechnet, Bearbeitungen wandern nicht mit. Genau das nehmen wir dem Nutzer ab.

## Status
**Spec** — kein Code. Modul 1 (Rollcontainer) spezifiziert, zur Freigabe.

## Einstieg
1. `AGENTS.md` — Regeln, Stack, Modul-Reihenfolge (verbindlich).
2. `STATE.md` — aktueller Stand.
3. `docs/superpowers/specs/2026-06-26-modul1-rollcontainer-spec.md` — Modul-1-Spec.
4. `docs/research/RESEARCH.md` — verdichtete Markt-/Tech-/MiniTec-Recherche + iCAD-Konfigurator-Mechanik aus den Seminaren.

## Architektur in einem Satz
Regelbasierte Engine (TS, isomorph) als Single Source of Truth → Render im Browser (R3F/three.js, Draco-glTF) **und** Export server-seitig (pythonocc → STEP/DXF/PDF) aus denselben Parametern. **Kein CAD-Kernel im Render-Pfad. STEP nie aus dem Mesh.**

## Roadmap
1. **Rollcontainer** — Snap-Montage fester Module + parametrische Profile. De-riskt die Engine.
2. **Einhausung mit Hubtüren** — erste echte Feature-Parametrik + Verbinder-Regelwerk.
3. Linearachse / Förderband / Arbeitsplatz.
