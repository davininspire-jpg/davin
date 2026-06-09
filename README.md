# Informed Exercise — Client Map App

A single-page web app for Davin Choo at [informedexercise.com](https://informedexercise.com) to manage home-visit personal training clients across Singapore on a map.

## Features

- **Map view** — Mapbox map of Singapore with client pins colour-coded by status (Confirmed / Lead / Inactive)
- **MRT station clusters** — Multiple clients at the same station group into a teal cluster badge; click to see all clients at that station
- **Table view** — Full sortable/searchable/filterable client list
- **Add / Edit drawer** — Slides in from the right; MRT station dropdown auto-fills Town and Zone
- **CSV import** — Drag-and-drop with preview table, validation, and template download
- **Filters** — Filter by Status and Day across both views
- **Local storage fallback** — Works without Supabase configured; data persists in the browser

## Setup

### 1. Clone and install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your keys:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_MAPBOX_TOKEN=pk.eyJ1...
```

- **Mapbox token** — Get a free public token at [mapbox.com](https://mapbox.com)
- **Supabase** — Optional. Without it the app uses localStorage.

### 3. Set up Supabase (optional)

Run `supabase-schema.sql` in your Supabase SQL Editor to create the `clients` table.

### 4. Run

```bash
npm run dev
```

## Tech stack

- React + Vite
- Mapbox GL JS (map)
- Supabase JS (database, optional)
- Tailwind CSS (styling)
- PapaParse (CSV parsing)
- DM Sans + Playfair Display (fonts)
