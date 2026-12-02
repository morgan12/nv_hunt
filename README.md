# HuntNV Scraper Explorer

React front end for the HuntNV hunting dataset. Pandas aggregates the CSV on the backend; C3 renders charts in the browser.

## Project layout

| Path                      | Role                             |
| ------------------------- | -------------------------------- |
| `data/`                   | Scraped datasets                 |
| `backend/app.py`          | Flask API routes and startup     |
| `backend/processing.py`   | Pandas loaders and aggregations  |
| `frontend/`               | React + Vite + C3 UI             |

For adding a new chart yourself, see [docs/ADDING_A_VISUALIZATION.md](docs/ADDING_A_VISUALIZATION.md).

## Prerequisites

- Python 3.11+
- Node.js 18+ (20+ recommended)
- Hunt data at `data/huntnv_hunting_data.csv` (run the fetch script if needed)

## One-time setup

From the project root:

```bash
python -m pip install -r requirements.txt
```

```bash
cd frontend
npm install
cd ..
```

## Start the application

You need two terminals.

### 1. API (pandas + Flask)

From the project root:

```bash
python -m backend.app
```

The API listens on [http://127.0.0.1:5000](http://127.0.0.1:5000).

Endpoints:

- `GET /api/health`
- `GET /api/quotas-by-animal` — sum of `Quota` by `species_x`
- `GET /api/hunts` — row-level table data

### 2. Front end (React)

```bash
cd frontend
npm run dev
```

Open the URL Vite prints (usually [http://127.0.0.1:5173](http://127.0.0.1:5173)).

The Vite dev server proxies `/api` requests to the Flask app, so both processes need to be running.

## Refreshing the source data

```bash
cd data
python fetch_hunting_data.py
```

Then restart the API (or just reload the page if the file was already loaded on demand — restart is safest).

## First visualization

The home page shows:

1. A C3 pie chart of total quota tags by animal
2. A scrollable table of hunt records underneath
