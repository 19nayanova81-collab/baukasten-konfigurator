# STATE.md — Baukasten-Konfigurator

> Aktueller Projektstatus + Architektur-Entscheidungen. Laufend aktualisieren (nicht nur am Projektende).
> **Stand: 2026-06-26 — initialisiert, Modul-1-Spec zur Freigabe**

---

## Aktuelle Phase
**Modul 1 (Rollcontainer) — Phase-1-Plan geschrieben (Walking Skeleton).** Noch **kein** Code. Nächster Gate: Steffen liefert STEP + Stammdaten (2 Teile) → Ausführung (subagent-driven oder inline).
Plan: `docs/superpowers/plans/2026-06-26-modul1-rollcontainer-phase1.md` (10 Tasks, Engine voll TDD).

## Abgeschlossen
- **Recherche (3 Web-Agenten):** Markt/Wettbewerb, technische Machbarkeit, MiniTec-Ist-Stand → verdichtet in `docs/research/RESEARCH.md`.
- **Seminar-Analyse:** 4 iCAD-Transkripte (Whisper) volltextlich extrahiert — Konfigurator-Mechanik, parametrische Logik, Verbinder-Regeln, Schmerzpunkte → RESEARCH.md §4.
- **Strategische Festlegung (Steffen):** StS-Produkt, white-label, MiniTec = erster Showcase (Steffen noch MiniTec-Mitarbeiter). **Eigenbau, nichts gekauft.**
- **Modul-Reihenfolge (Steffen):** 1) Rollcontainer → 2) Einhausung mit Hubtüren.
- **Modul-1-Spec** geschrieben (evidenzbasiert): `docs/superpowers/specs/2026-06-26-modul1-rollcontainer-spec.md`.
- Governance: `AGENTS.md`, `CLAUDE.md`, `README.md`, `STATE.md`, `DECISIONS.md`, `.gitignore`. git init.

## Nächste Schritte (Gate vor Build)
1. **Steffen gibt Modul-1-Spec frei** (offene Punkte §8: parametrisches Grundmodul ja/nein, Brand-Name).
2. **Bauteildaten-Spike:** Top-Rollcontainer-Teile als STEP von TraceParts/3Dfindit → glTF-Pipeline (occt-import-js + Draco) testen.
3. **Fangpunkt-Datenmodell** klären: aus STEP ableitbar oder manuell annotieren?
4. Ports in `PORT-REGISTRY.md` reservieren.
5. Dann `writing-plans` → Implementierung (TDD).

## Architektur-Entscheidungen (Kurzlog)
- **Kein CAD-Kernel im Render-Pfad.** Engine isomorph (TS, Browser+Node), Single Source of Truth. STEP server-seitig (pythonocc) aus Parametern, NIE aus Mesh.
- **Rollcontainer zuerst**, weil in iCAD fast nicht-parametrisch (Snap-Montage fester Module) → entschärft das Hauptrisiko (Regel-Engine = 60–70 % der Arbeit).
- **Differentiator:** parametrisches Grundmodul (Sonderlänge), das iCAD nicht kann.
- **Stack:** R3F/three.js + Draco-glTF (Render); FastAPI + pythonocc (Export); Zustand; React 19/Vite/Tailwind/Radix.

## Rollen
- **Owner:** Steffen. **Koordination/Reporting:** Elara. **Mitentwicklung:** Naya (arbeitet nach dieser AGENTS.md/Spec).

## Bekannte Schulden / Risiken
- Regel-/Feature-Engine = Hauptaufwand (erst Modul 2 voll gefordert).
- Fangpunkt-Stammdaten-Pflege skaliert mit Katalogbreite.
- Web-Recherche-Preise/Detail aus Snippets (WebFetch geblockt) — bei Bedarf re-verifizieren.
- IP: MiniTec-Bauteilgeometrie nur Showcase-tauglich halten, Engine brand-neutral.

## Infrastruktur-Quickref
- **Repo:** lokal `08_labs/baukasten-konfigurator` · Remote (privat): `github.com/sts-change/baukasten-konfigurator` · Branch `main`.
- **Naya-Austausch:** über GitHub (privates Repo, DEC Steffen 2026-06-26). Naya clont von dort. *(Bewusste Abwägung: MiniTec-Showcase-Inhalt auf externer Cloud, Steffen noch MiniTec-Mitarbeiter.)*
- Ports: **TBD** (zu reservieren) · Daten: TraceParts/3Dfindit → glTF, nicht im Repo.
- Roh-Quellen: `~/Documents/NextCloudStS-Change/Naya/MiniTec-iCAD-Seminare/`
