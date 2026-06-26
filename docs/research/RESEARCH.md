# Research-Digest — Baukasten-Konfigurator

> Verdichtung aus: 3 Web-Recherchen (Markt / Technik / MiniTec-Ist-Stand) + Volltext-Extraktion der 4 iCAD-Seminar-Transkripte. Stand 2026-06-26.
> Roh-Quellen: `~/Documents/NextCloudStS-Change/Naya/MiniTec-iCAD-Seminare/` (4 mp4, Broschüre, `analysis/` mit Transkripten `*_audio.txt`, Frame-Analyse, Nayas PRD v0.1). Web-Snippets (WebFetch war geblockt) → Preise/Detail re-verifizieren.

---

## 1. Markt

- **item Engineeringtool** = UX-Maßstab im Aluprofil-Segment: echtes Browser-Echtzeit-3D, Drag&Drop, Auto-Stückliste + Montageanleitung + CNC-/Fertigungsfiles, Login/Projektbindung. (welcome.item24.com)
- **Alusic** überraschend stark: geführter Konfigurator mit virtueller Assistenz (zeigt Konstruktionsfehler), 2D/3D-Export DWG/STEP, Direktbestellung — eng auf Förderer fokussiert.
- **Bosch Rexroth MTpro**, **MayTec MayCad** (Engine: **Framexpert**, white-label OEM), **RK Rose+Krieger** (nur Product Finder + PartCommunity-CAD), **Motedis** (Shop-Wizards). Tief, aber werkzeughaft/login-/partnergebunden.
- **SaaS-Plattformen:** ShapeDiver (parametrische CAD-Tiefe via Grasshopper, STEP-Export, ab ~199 €/Mon) · Threekit (Foto-Real + STEP, teuer, hohes Authoring) · Roomle (modulare Möbel, schön, wenig MB-CAD-Tiefe) · Zakeke **raus** (kein echtes CAD). DynaMaker = stärkster „Kauf-statt-Bau"-Kandidat für parametrische CAD-Konfiguratoren.
- **Marktlücke:** Niemand verbindet **Roomle-Glätte (mobil/AR/schön)** mit **ShapeDiver/item-Engineering-Tiefe (parametrische Constraints, STEP/CNC/BOM, Validierung)** bei niedriger Authoring-Schwelle und white-label/hersteller-übergreifend. Genau dort positioniert sich dieses Produkt.

**Entscheidung Steffen:** Nichts kaufen — Eigenbau. (Buy-Kandidaten dokumentiert, falls Re-Evaluierung.)

## 2. Technik

- **Kein CAD-Kernel im Render-Pfad.** Reale Profil-Konfiguratoren trennen leichte regelbasierte Szenengraph-Geometrie (Browser, Echtzeit) von serverseitiger Kernel-Stufe (nur STEP/Fertigungs-Export). Blaupause: **Salsita/KILO** — isomorphe parametrische DSL (TS, läuft in Node + Browser), „what you configure is what gets produced".
- **Scale ≠ Bohrung:** Profil = einziges längen-parametrisches Element (Querschnitt fix, Länge = Extrusionsparameter). Bohrungen/Endbearbeitung/Verbinder = **per Regel platzierte Features**, skalieren NICHT mit, werden positioniert. (Autodesk iParts: „Scale skaliert keine Parameter".)
- **STEP-Export:** server-seitig via **pythonocc-core** (AP203/AP214, inkl. Baugruppen-Hierarchie XCAF/XDE) aus den Konfig-Parametern — NICHT aus dem Mesh (Reverse-Engineering-Problem). Asynchron/on-demand.
- **opencascade.js** (WASM) kann STEP *schreiben* (`STEPControl_Writer`), aber schwer (~2,4 MB komprimiert custom-build, @beta-volatil) → nur falls Offline/Datenschutz-Zwang. occt-import-js / cascadio = read-only (Import/Viewer).
- **Asset-Pipeline:** STEP → glTF via occt-import-js/cascadio (headless, CI-tauglich), Draco-Kompression via glTF-Transform (70–95 % kleiner). Build-Step: jedes Bibliotheksteil einmal → optimiertes GLB.
- **Render:** three.js + React Three Fiber + drei (Default). Babylon.js nur bei WebGPU-Schwerlast. Dedizierte Web-CAD-Kernel (CAD Exchanger, zoo.dev) nur bei zwingender Live-B-Rep-Interaktivität — hier nicht.
- **Hauptrisiko:** Regel-/Feature-Engine = ~60–70 % der Arbeit, nicht die 3D-Engine. Profil-Datenstamm (Querschnitt, Nut-Topologie, Verbinderregeln, BOM) = mühsame Stammdatenarbeit, skaliert mit Katalogbreite.

## 3. MiniTec Ist-Stand

- **iCAD Assembler v3.3.5** — Windows-only, ZIP ~1 GB / EXE 802 MB, kostenlos mit **jährlicher Lizenzverlängerung** (zuletzt bis 01.02.2027). Bestätigt.
- **6 Online-Konfiguratoren live** (minitec.de/service/konfiguratoren): Arbeitsplätze, Förderbänder, Linearachsen LR, Verstelleinheiten, Gleitführungen, Wellen. **Arbeitsplatz-Konfigurator (2023)** = fortschrittlichster: echtes 3D-Echtzeit-Preview, geführt, Plausibilität, Live-Richtpreis, PDF-Datenblatt — **kein STEP-Export**. Die übrigen 5 eher 2D-Formular (unsicher).
- **CAD-Daten verfügbar (wichtig):** MiniTec-Bauteile als **STEP/IGES/STL/DWG** + nativ (SolidWorks/Inventor/Creo/CATIA) über **TraceParts** (sauberste Formatabdeckung) und **3Dfindit** (ex-CADENAS PARTcommunity) — kostenlos mit Login. US-Seite minitecframing.com hat .step direkt. → solide Datengrundlage.
- **Lücke:** Konfiguratoren liefern keinen direkten STEP-Export; iCAD ist Desktop-schwer. MiniTec modernisiert konfiguratorweise, kein verifizierter Plan für vollständige iCAD-Web-Ablösung.

## 4. iCAD-Konfigurator-Mechanik (aus Seminar-Transkripten)

**Korrektur zu Nayas Frame-Analyse:** Feuerwehr-Seminar hielten **Julia Frego + Andreas Schmidt** (Mod. Stefan Wache), NICHT Steffen. Steffen = Teil 1/2 + Praxistipps.

**Zwei Ebenen, die die Engine trennen muss:**
- (A) **Freies parametrisches Konstruieren** (Profile einbauen/längen/verbinden via Fangpunkte).
- (B) **Eingebettete Konfiguratoren** = geführte Dialoge, Muster: `Bibliothek → Konfiguration X → schrittweise Fragen, jede mit Auto-Refresh-Vorschau → OK → Baugruppe generiert → benennen → einbauen`.

**Konfigurator-DSL muss können:** geordnete Frage-Sequenz (Auswahl / Zahl / ja-nein), **Conditional-Branching** (Messerkante nur bei 45er-Band; Stützrolle aus bei Mittenantrieb; Wellenende-Frage nur bei Zahnriemenumlenkung; Einlaufhöhe entfällt bei eigenem Gestell), Defaults, Live-Recompute, **parameter-kodierte Modell-ID** (`FB45-AA2000-SB350-SF40Weiß`) + **Dedup nach Parametersatz**.

**Förderband-Parameter (Reihenfolge):** Baureihe (90/45) → Messerkante (cond.) → Achsabstand (2000) → Ein-/Auslaufhöhe (opt.) → Gurtbreite (350/400) → Halterung Seitenführung → Seitenführung-Typ (cond.) → A1-Halterabstand (500) → Stützen → Stützrolle (cond.) → Antrieb → Motor (nach Geschwindigkeit) → Position → Fördergurt.
**Linearachse:** Werkstoff (Standard/Rostfrei) → Schienentyp → Hublänge → Wellensicherung (ja/nein) → Laufwagen → Antriebsart (cond. Wellenende: Wellenzapfen / Bohrung-Passfedernut).
**Ablagekonsole:** Breite (Portalabstand) + Tiefe (Arbeitstiefe) + Klemmhebel-Variante.

**Verbinder-Regelwerk:** „Alle Verbindungssätze setzen" → Auto-Inferenz des passenden MiniTec-Profilverbinders aus Stoß-Geometrie. Regeln: Profilverbinder **45 SF** (Standard-Eck 45er, selbstfurchend) · **N45** (geschlossenes Gestell) · **Profilverbinder kurz** (wenn Abdeckkappe → Kollisionsvermeidung) · **Gehrungsverbinder** (90° + bel. Winkel, erzeugt Bohrungs-/Gehrungsbearbeitung). Beschlag-Abstände hardcoded: Fallenverschluss 45 → 50 mm Bohrabstand; Scharnier → 5 mm lichtes Maß.

**Längenkorrektur-Formeln (heute manuell, = Automatisierungs-Chance):** −22 mm Tischplattenstärke · −65 mm Gelenkfuß über Anschlussplatte · +55 mm untere Streben bei 120 mm Bodenfreiheit.

**Durchbiegung:** iCAD rechnet **keine Traglast** — nur Einzelprofil-Durchbiegung: 3 Lagerfälle (einseitig eingespannt / aufliegend / zweiseitig eingespannt) + Last (N) → Durchbiegung mm aus Widerstandsmoment. Max-Tragfähigkeit ist Katalog-Statik (Grundebene 100 kg, RC 500 kg).

**Stückliste:** live aus Modell, Spalten Pos-Nr (=Zeichnungs-Pos) / Artikelnr / Benennung / Länge / Menge; Preisliste-CSV-Overlay ersetzt Gewicht-Spalte (Zukaufteile = Tagespreis, nicht drin); Gruppen-Dropdowns; „in Stückliste ohne Verbau", „Zusatzteile" (Datensatz ohne Geometrie), „ausblenden", Kommentare.

**Vom Referenten genannte Schmerzpunkte (= Produktthese):** (1) Profilverbinder fehlen im STEP-Export · (2) Längenkorrekturen im Kopf · (3) Bearbeitungen skalieren nicht · (4) Fangpunkte oft ungünstig · (5) zerlegte Baugruppe „kaputt-editierbar" · (6) `Baugruppe importieren` verliert Fangpunkte · (8) RAM-Limit ~8 GB · (9) kein Spiegeln, kein freies Konstruieren außerhalb Baukasten, keine zwei Zustände (Tür offen/zu).

**Transkript-Unsicherheiten** (vor Engine-Bau mit Katalog verifizieren): „iCard/eCard" = iCAD; „45-Hud/Herd-Profile" = vermutl. Winkel-/Gehrungsprofile; „Profilnode" = Profilnut; Krafteinheit = Newton. Katalog-Referenz S. 363 (Kastentisch).
