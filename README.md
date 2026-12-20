# Claude Collective Frontend

Discover skills, MCP servers, prompts, jobs, and showcase projects. Everything you need to build with Claude.

![](./public/demo.png)

## Getting Started

### Prerequisites

Ensure you have Node.js 18.17.0+ installed. This project uses `npm` for package management.

### Running Development Server

The current development environment connects directly to the production API at `https://api.claudeai.directory/api`. Set `NEXT_PUBLIC_API_URL` to the API base including `/api`. Server reads and rewrites use the same base unless `API_INTERNAL_URL` supplies an origin without `/api`. No companion servers are needed.

Run `npm run dev` from `fe/`. Sign-ins, submissions, purchases, votes and downloads use the configured account and database. Use isolated tests for write workflows. Development sessions are stored separately per API.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## Production Deployment

### Architecture
- **Frontend**: Next.js in Docker on port `3000`
- **Domain**: `claudeai.directory` → nginx (host) → Next.js (port 3000)

### First-time setup
```bash
# 1. Copy env and fill in real values
cp .env.production .env

# 2. Start the frontend container
docker compose up -d --build

# 3. Set up domain + SSL (requires DNS A record pointing to this server)
sudo bash setup-domain.sh
```

## Restart Commands (Production)

### After a code change or `.env` change
`NEXT_PUBLIC_*` vars are baked in at **build time** — always use `--build`:
```bash
docker compose up -d --build

docker compose --env-file .env.local up -d --build

```

### Restart without rebuilding
```bash
docker compose restart frontend
```

### Full stop and start
```bash
docker compose down
docker compose up -d
```

---
