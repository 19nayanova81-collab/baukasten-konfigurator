# Spec — Modul 1: Rollcontainer-Konfigurator

> Evidenzbasiert aus 4 MiniTec-iCAD-Seminaren (Volltext-Transkripte + Frame-Analyse), Markt-/Tech-/MiniTec-Recherche.
> Quellen: `docs/research/RESEARCH.md`. Stand: 2026-06-26. Status: **Entwurf, zur Freigabe.**

---

## 0. Produktthese (gilt für alle Module)

Nicht „mach das iCAD schöner und web-basiert". Sondern: **Wir automatisieren die Kognition, die das iCAD dem Nutzer aufbürdet.** Steffen nennt im Seminar selbst die drei wiederkehrenden Schmerzen des Originals:

1. **Profilverbinder fehlen im STEP-Export** — sie sind nur Stücklisten-Info, keine Geometrie. O-Ton: *„nur eine Information, die hinter dem Profil steckt, die nicht als Modell exportiert wird."* In der Explosionszeichnung im Fremd-CAD fehlen sie; man setzt jeden manuell.
2. **Längenkorrekturen rechnet der Mensch im Kopf** — −22 mm Plattenstärke, −65 mm Gelenkfuß über Anschlussplatte, +55 mm Bodenfreiheit. Hardcoded-Erfahrungswissen, nirgends automatisiert.
3. **Bearbeitungen skalieren nicht mit** — Profil verlängern = alle Bohrungen/Gehrungen von Hand neu setzen.

Diese drei Automatisierungen sind der verteidigbare Engineering-Vorteil gegenüber item/Bosch Rexroth/MayTec. **Modul 1 (Rollcontainer) zeigt sie noch nicht voll** — es de-riskt die Engine. **Modul 2 (Einhausung mit Hubtüren) ist der erste echte Test der parametrischen Automatisierung.**

## 1. Warum Rollcontainer als Modul 1

Der Rollcontainer ist in iCAD **fast nicht parametrisch** — und das macht ihn zum idealen, risikoarmen Erstmodul.

- Julia (Feuerwehr-Seminar), wörtlich: *„Die Module an sich können nicht verändert werden. Sie können nicht sagen, ich brauche einen Rollcontainer in Sonderlänge 1400 statt 1200. Das sind vorgefertigte Module, deswegen können Sie die rein nur verschieben."*
- Kern-Mechanik: *„Im Assembler spielt die Geometrie eine untergeordnete Rolle, die komplette Konstruktion verläuft über Fangpunkte."*

Heißt: Rollcontainer = **Snap-Point-Montage fester Vorfertig-Module + wenige längen-parametrische Profile.** Damit beweist Modul 1 die **Snap-Engine + Bibliothek + Live-Stückliste + STEP/PDF-Export**, ohne die harte Feature-Parametrik lösen zu müssen.

**Sofort-Differentiator:** Die meistgestellte Kundenfrage im Seminar war die Sonderlänge (1350 statt 1200) — die iCAD *nicht* kann (festes Artikel-Black-Box). Wenn wir das Grundmodul als parametrischen Rahmen (4 Längsprofile + Verbinder) modellieren, lösen wir diesen realen, ausgesprochenen Schmerz am Tag 1.

## 2. Architektur-Prinzip (gilt projektweit)

**Kein CAD-Kernel im Render-Pfad.** Bestätigt durch Markt (niemand baut so) und durch das iCAD-Verhalten selbst.

```
         ┌─────────────── Single Source of Truth ───────────────┐
         │   Konfigurations-Parameter + Szenengraph (JSON)       │
         │   regelbasierte Engine (TypeScript, isomorph)         │
         └───────┬───────────────────────────────────┬──────────┘
                 │                                     │
      Render-Pfad (Browser)                  Export-Pfad (Server)
      R3F/three.js, vorgebackene             pythonocc/OCCT baut
      Draco-glTF-Library,                    B-Rep aus denselben
      Instancing                             Parametern → STEP/DXF/PDF
```

- **Render-Modell ≠ Export-Modell** — beide aus *denselben Parametern* deterministisch erzeugt, NICHT STEP aus dem Mesh ableiten (geht nicht sauber).
- Export ist **asynchron/on-demand** (Sekunden), nicht im Render-Loop → WASM-Payload-Größe irrelevant.

## 3. Datenmodell (Snap-Engine)

**Komponente** = Bibliotheks-Eintrag mit:
- `artikelnr`, `benennung`, `gewicht`, optionale `preis`-Quelle
- `mesh` (Draco-glTF) ODER `parametric: {achse, min, max, default}` (Profile)
- `fangpunkte[]` — benannte Ankerpunkte mit Position + Achse + erlaubten Einbauweisen
- `bom[]` — bei Modulen: vollständige enthaltene Teile (Profile, Bearbeitungen, Befestigung)

**Szene** = Graph aus platzierten Komponenten; Kanten = Fangpunkt-an-Fangpunkt-Bindungen. Platzierung snappt Anker an Anker (wie iCAD).

**Rollcontainer-Bibliothek Modul 1 (aus Feuerwehr-Seminar):**
- Grundmodule LR2 / LR4-2 (3 Ausführungen) — fix, *aber*: Längsprofile parametrisch optional (Differentiator)
- Kastenaufbauten H600 / H800 / H1800 (fix, per „Ersetzen" tauschbar)
- Aufbau Gitterbox (fix), Boden-/Deckelplatten, Grundplatten, Ebenen, Lagerungsschienen
- Zubehör: Sperrriegel, Sicherungsriemen (Schlauchhalteriemen), Federriegel, Rollenanschläge
- Kistenlagerung RCEB (Eurobox, schon im iCAD), RCMB (Mehrwegbehälter)
- Freie Profile 30×30, 45×45 (längen-parametrisch, der einfache Fall)

## 4. Funktionsumfang Modul 1 (MVP)

**In Scope:**
- 3D-Viewer (R3F): Orbit/Pan/Zoom, Maus + Touch, Bauteil-Auswahl → Highlight
- Snap-Point-Montage: Modul/Profil aus Katalog → an Fangpunkt andocken; „Ersetzen" für Kastenaufbau-Varianten
- Längen-parametrische Profile (30×30, 45×45) + **parametrisches Grundmodul** (Sonderlänge) als Differentiator
- Live-Stückliste: Pos-Nr (= Zeichnungs-Pos), Artikelnr, Benennung, Länge, Menge, Gewicht — bidirektional verknüpft (Hover/Klick → 3D-Highlight)
- Export: STEP der Baugruppe (server-seitig) · PDF (Iso-Ansicht + Stückliste + Mehrfachansichten) · CSV-Stückliste
- RFQ: Konfiguration → Anfrage **an Fachhändler** (BOS-Vertriebsmodell, siehe §6), nicht „Warenkorb"
- White-Label: Branding (Logo/Farben) austauschbar; MiniTec ist erster Showcase-Skin
- Responsive Desktop + iPad

**Out of Scope (Modul 1):**
- Preise (nur Gewicht; Preis-CSV-Overlay erst Phase 2 — Zukaufteile haben Tagespreise)
- Durchbiegungsrechner (Phase 2)
- Feature-Parametrik (Bohrungen/Gehrungen mitwandern) → Modul 2
- Verbinder-Auto-Inferenz → Modul 2
- Nutzer-Accounts, Kollaboration, ERP-Integration

## 5. Stückliste & Export — Details aus dem Seminar

- BOM entsteht **live aus dem Modell**; jede Änderung aktualisiert sofort (*„der ganze Tisch wächst, die Stückliste ändert sich direkt mit"*).
- Module bringen ihre komplette Teileliste mit (alle Profile + Bearbeitungen + Befestigung). In der UI als aufklappbare Gruppe.
- PDF enthält: Projektkopf (Name/Nr/Ansprechpartner/Tel/Firma), Iso-Ansicht, Stückliste, Mehrfachansichten, Fertigungszeichnungen bearbeiteter Teile. iCAD bettet editierbare Quelldatei ein — wir betten die Konfigurations-URL/JSON ein.
- **STEP-Verbinder-Lücke umkehren:** Wo iCAD Verbinder weglässt, exportieren *wir* sie als Geometrie (bewusster Vorteil) — in Modul 1 trivial (feste Module bringen sie mit), in Modul 2 über Verbinder-Regelwerk.

## 6. Vertriebsmodell (verbindlich fürs RFQ-Design)

BOS-Kunden (Blaulicht: Feuerwehr, THW, Malteser, DRK, Bundeswehr) bestellen **nicht direkt**, sondern über **GFD-Fachhändler**. Kommunikation darf direkt laufen, Auftrag läuft über Händler, Endpreis identisch. → RFQ muss Händler-Routing vorsehen, kein E-Commerce-Checkout.

## 7. Tech-Stack

| Schicht | Wahl | Quelle |
|---|---|---|
| Frontend | React 19 + Vite + TS (strict) + Tailwind + Radix | TECHSTACK + Kontor-Konvention |
| 3D | three.js via React Three Fiber + drei; `InstancedMesh` für Wiederholteile | Tech-Recherche |
| State | Zustand | Konvention |
| Engine | regelbasiert, TS, isomorph (Browser + Node) | Tech-Recherche (Salsita-Muster) |
| Backend | Python FastAPI | TECHSTACK, OCCT-Anbindung |
| STEP/DXF | pythonocc-core (OCCT), server-seitig, on-demand | Tech-Recherche |
| Asset-Pipeline | STEP → glTF via occt-import-js/cascadio + Draco (glTF-Transform) | Tech-Recherche |
| Daten | MiniTec-Bauteile via TraceParts/3Dfindit (STEP/IGES, frei mit Login) | MiniTec-Recherche |

**Local-first** (DEC-052) wo sinnvoll. Ports erst in `PORT-REGISTRY.md` reservieren.

## 8. Offene Punkte (Gate vor Build)
- **Bauteildaten beschaffen:** Top-Rollcontainer-Teile als STEP von TraceParts/3Dfindit ziehen → glTF-Pipeline-Spike. (Steffen hat als Mitarbeiter Zugang.)
- **Produktname/Brand:** white-label-neutral; Naya-Arbeitstitel „MiniConfig" ist MiniTec-flavoured → ersetzen.
- **Fangpunkt-Datenmodell:** aus den STEP-Modellen ableitbar oder manuell annotieren? → erster Spike.
- **Parametrisches Grundmodul:** rechtfertigt der Differentiator den Aufwand schon in Modul 1, oder erst Modul 2? Entscheidung mit Steffen.

## 9. Roadmap
1. **Modul 1 — Rollcontainer** (dieses Dokument): Snap-Engine + Bibliothek + BOM + Export. De-riskt die Architektur.
2. **Modul 2 — Einhausung mit Hubtüren:** variable Grundfläche (W×L×H), wiederholende Felder (Instancing), Tür + Verriegelung als Features, Verbinder-Regelwerk, **erste echte Feature-Parametrik** (die 3 Automatisierungen aus §0).
3. Weitere iCAD-Konfiguratoren (Linearachse, Förderband, Arbeitsplatz) — Mechanik bereits extrahiert (`docs/research/RESEARCH.md` §Konfiguratoren).

## 10. Hauptrisiko
Die **regelbasierte Engine ist das Herzstück (~60–70 % der Arbeit), nicht die 3D-Anzeige.** Modul 1 hält dieses Risiko klein (Snap-Montage fester Module). Der gefährlichste Architekturfehler wäre, STEP aus dem Mesh ableiten zu wollen — verboten (§2). Zweitgrößtes Risiko: Fangpunkt-Stammdaten-Pflege skaliert mit Katalogbreite.
