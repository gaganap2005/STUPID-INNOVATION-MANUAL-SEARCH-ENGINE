# Manual Search Engine

A deliberately inefficient search engine: you search Wikipedia summaries, then **earn** the right to read them by playing a Flappy Bird–style game. Higher scores unlock more of the article, followed by a fake “decryption” step.

## Prerequisites

- Node.js 18+ (uses `fetch` and `node --watch` on the server)

## Setup

From the project root:

```bash
npm install
```

This installs the root dev dependency (`concurrently`) and all **workspace** packages (`client`, `server`).

## Run (development)

```bash
npm run dev
```

- **API:** [http://localhost:3001](http://localhost:3001) — `GET /search?q=your+query`
- **App:** [http://localhost:5173](http://localhost:5173) — Vite proxies `/search` to the API

## Production build (client only)

```bash
npm run build -w client
npm run preview -w client
```

Serve the API separately (`npm run start -w server` or `node server/index.js`).

## Project layout

- `client/` — React + Vite + Tailwind
- `server/` — Express + Wikipedia REST API proxy
