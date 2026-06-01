# Sales Analytics Dashboard

A fully interactive sales analytics dashboard built with React and Recharts.

## Features
- Revenue vs Target area chart
- Monthly orders bar chart
- Sales breakdown by category (pie chart)
- Top products table with growth indicators
- Regional revenue by quarter
- Time range filter (3M / 6M / 12M)
- Tabbed navigation: Overview, Products, Regions, Categories

## Tech Stack
- React 18
- Recharts (charting library)
- Pure CSS (no UI framework)

## Run Locally

```bash
npm install
npm start
```

Open http://localhost:3000

## Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── App.js              # Main dashboard component
├── index.js            # React entry point
├── data/
│   └── salesData.js    # All mock data
└── components/         # Reusable components (KPI card, tooltip, etc.)
public/
└── index.html
```
