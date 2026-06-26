# DECISIONS.md — Baukasten-Konfigurator

> Architektur- und Produktentscheidungen mit Begründung. Neueste oben.

## D-003 · 2026-06-26 · Modul-Reihenfolge: Rollcontainer → Einhausung mit Hubtüren
Steffen. Modul 1 = Rollcontainer (in iCAD fast nicht-parametrisch → Snap-Montage, de-riskt die Engine + Sofort-Differentiator Sonderlänge). Modul 2 = Einhausung mit Hubtüren (erste echte Feature-Parametrik + Verbinder-Regelwerk). Nicht Linearachse (war Elaras erster Vorschlag, verworfen).

## D-002 · 2026-06-26 · Eigenbau, kein Buy
Steffen. Trotz tauglicher Plattformen (DynaMaker, ShapeDiver, Framexpert) → Eigenbau, volle Kontrolle, white-label-fähig. Buy-Kandidaten in RESEARCH.md §1 dokumentiert, falls Re-Evaluierung.

## D-001 · 2026-06-26 · Positionierung: StS-Produkt, white-label, MiniTec-Showcase
Steffen (noch MiniTec-Mitarbeiter) baut als internen Showcase für MiniTec, aber die IP/Engine gehört StS und bleibt brand-neutral/mandantenfähig. MiniTec ist erster Skin. Entschärft IP-Frage (interner Mitarbeiter-Bau); Datengrundlage via TraceParts/3Dfindit verfügbar.

## A-001 · 2026-06-26 · Kein CAD-Kernel im Render-Pfad (Architektur)
Aus Tech-Recherche + iCAD-Verhalten. Regelbasierte Engine (TS, isomorph) = Single Source of Truth. Render im Browser (R3F/glTF) und Export server-seitig (pythonocc → STEP) aus denselben Parametern. STEP NIE aus dem Mesh ableiten. Verbindlich.
