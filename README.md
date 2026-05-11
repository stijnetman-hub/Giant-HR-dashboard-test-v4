# Giant HR Dashboard
**Intelligence Group — Prototype**

## Over dit project
HR-dashboard prototype gebouwd voor Intelligence Group. Het doel is om Giant — 
nu primair een recruitment-tool — ook bruikbaar te maken voor HR Managers.
Kernfunctionaliteiten: arbeidsmarktdata, benchmarking en retentie-inzichten.

## Projectcontext
- Gebouwd als onderdeel van afstudeeronderzoek (Hogeschool Rotterdam, 2025–2026)
- Onderzoek: hoe kan Intelligence Group minder afhankelijk worden van de recruitment/AMC-markt 
  door HR als doelgroep te bedienen
- Interviews afgenomen bij: ING, Sint Franciscus Ziekenhuis, ZZG Zorggroep, Partou, mybrand, Pluggerz

## Mapstructuur
```
giant-dashboard/
├── index.html          ← Hoofdbestand, open dit in de browser
├── css/
│   └── styles.css      ← Alle styling (Giant huisstijl: wit, navy #1a2340, rood #C8102E)
├── js/
│   ├── landing.js      ← Landingspagina: rolkeuze, enterDashboard()
│   ├── navigation.js   ← Pagina-routing, simpel/gedetailleerd toggle, setBmView()
│   ├── dashboard.js    ← Samenvatting view toggle (totaal/gedetailleerd)
│   ├── benchmark.js    ← Segmentatie, marktdata, updateMarketBars(), drag-and-drop
│   └── upload.js       ← Upload modal, parser (parseHRText), fillFields(), toast
└── README.md           ← Dit bestand
```

## Huisstijl
- Primair: `#1a2340` (navy) en `#C8102E` (rood)
- Font: Inter (Google Fonts)
- Achtergrond: `#f4f4f4` (landing) / `#f0f2f5` (dashboard)
- Cards: wit, border `#ebebeb`, border-radius 12px

## Rollen
- **Recruiter** — standaard Giant dashboard (samenvatting, arbeidsmarktdata)
- **HR Manager** — extra: Retentie, Benchmark en Salarisdata in sidebar + extra KPIs

## Huidige features
- Landingspagina met rolkeuze (Recruiter / HR Manager)
- Samenvatting: Totaal overzicht (visueel) / Gedetailleerd overzicht
- Benchmark pagina met:
  - Segmentatie: Sector, Vakgebied, Regio, Bedrijfsgrootte, Bedrijfsgroepering
  - 5 blokken: Verzuim, Salaris, Arbeidsvoorwaarden, Verloop, Leeftijdsopbouw
  - Blokken aan/uitzetten via checkboxes
  - Drag-and-drop volgorde aanpassen
  - Eigen data invullen per blok
  - Upload via bestand (.xlsx, .csv, .docx, .txt) of vrije tekst
  - Exporteren als PDF en Excel/CSV
- Giant AI inputbar (UI only)

## Nog te bouwen (backlog)
- Retentie pagina (signaleringsscherm met heatmap per afdeling)
- Salarisdata pagina (functie-level vergelijker met trendlijn)
- Echte API-koppeling met Giant data
- Exporteer-naar-PowerPoint functie
