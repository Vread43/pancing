# Pancing2U — Teman Pancing Malaysia

Real-time fishing companion for Malaysia anglers. Discover verified fishing spots, weather conditions, competitions, and community presence.

## Quick Start (Local Development)

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- pnpm or npm

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Backend runs at http://localhost:3001

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173

### 3. Seed Data (Optional)

```bash
cd backend
npm run db:seed
```

## Docker

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- PostgreSQL: localhost:5432

## Features (Phase 1)

- **Map** — Fishing spots with verification status (green = verified, yellow = pending)
- **Add Spot** — Submit new spots without login
- **Spot Detail** — Weather overlay, "I'm here" presence (Lepak Mode)
- **Competitions** — List and map view
- **Multi-language** — Malay (default), English, Indonesian, Thai

## Tech Stack

- **Frontend:** React, TypeScript, Vite, TailwindCSS, Leaflet, i18next
- **Backend:** Node.js, Express, TypeScript, Prisma
- **Database:** PostgreSQL

## Project Structure

```
Pancing/
├── backend/          # Express API
│   ├── prisma/       # Schema & migrations
│   └── src/          # Routes, handlers
├── frontend/         # React SPA
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── i18n/     # Translations
│       └── lib/      # API, utils
└── docker-compose.yml
```
