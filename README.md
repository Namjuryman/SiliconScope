# SiliconScope

SiliconScope is an IC paper intelligence workbench for searching, filtering, and exploring integrated-circuit research metadata across papers, venues, topics, authors, institutions, and regions.

This repository is the **public demo edition**. It is designed to show the current product direction and technical architecture without publishing the full private corpus.

## Current Status

SiliconScope is under active development. The private version contains a larger local metadata database and experimental ranking workflows. This public demo includes:

- React + Vite frontend
- Express + SQLite backend
- Paper search with lightweight semantic expansion
- Paper detail page
- Topic, author, institution, mentor, venue, and geo exploration pages
- Reading state, tags, notes, comments, and moderation scaffolding
- A sampled SQLite demo database
- Docker and local development scripts

The demo database contains metadata only. It does **not** include PDFs, private notes, private users, API keys, or the complete production corpus.

## Demo Dataset

The included database is intentionally sampled:

- `ic_database/ic_papers.sqlite`
- `ic_database/summary.json`
- about 1,500 metadata rows
- selected high-signal IC venues and recent papers
- no PDF files

To regenerate a public sample from a private/full database:

```bash
node scripts/create-demo-db.cjs /path/to/private/ic_papers.sqlite ./ic_database/ic_papers.sqlite
```

Keep the full database private. The public demo should only ship a small metadata sample.

## Quick Start

Requirements:

- Node.js 22+
- npm

Install dependencies:

```bash
npm run install:all
```

Run the demo:

```bash
npm run dev
```

Then open:

```text
http://127.0.0.1:5173
```

Backend API:

```text
http://127.0.0.1:8751
```

## Docker

Create `.env` from `.env.example`, then:

```bash
docker compose up --build
```

The container serves the production frontend through the backend and uses the sampled SQLite database.

## Architecture

```text
frontend/
  React + Vite UI
  search workbench, paper details, rankings, geo, venues

backend/
  Express API
  SQLite / better-sqlite3 / Drizzle schema
  search, profiles, topics, geo, comments, reviews, moderation

ic_database/
  public demo SQLite sample
```

Important API routes:

- `GET /api/search`
- `GET /api/papers/:id`
- `GET /api/topics`
- `GET /api/authors/:name`
- `GET /api/institutions/:name`
- `GET /api/geo`
- `GET /api/venue-matrix`
- `GET /api/mentor/institutions`

## What Is Not Public

The following are intentionally not included:

- full paper corpus
- publisher PDFs
- school subscription access
- private Zotero/library content
- private user notes
- private API keys
- production deployment secrets

Paper reading should jump to official publisher pages or DOI links. The project does not redistribute copyrighted PDFs.

## Roadmap

Near-term:

- improve UI polish toward a mature academic search product
- make all profile/detail pages share the same route and link conventions
- improve author and institution disambiguation
- add richer venue/year/topic drill-downs
- precompute more ranking snapshots for near-zero runtime calculation
- add a PDF-local-library connector for private deployments
- add IEEE API ingestion for metadata freshness

Longer-term:

- weekly metadata refresh pipeline
- public website deployment
- mobile-friendly daily circuit reading view
- professor and institution pages with verified homepage/photo fields
- AMiner-like scholar/institution graph exploration
- paid/private hosted edition

## License

License is not finalized yet. Treat this repository as a public technical preview unless a license file is added.
