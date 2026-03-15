# Autonomous Studio

A TypeScript pipeline that autonomously produces and publishes YouTube videos on a schedule — no human intervention required.

**Pipeline:** trending topic → script → voice synthesis → scene images → audio mix → video render → thumbnail → YouTube upload

---

## Prerequisites

- Node.js 20+
- ffmpeg installed on the host (`apt-get install -y ffmpeg` / `brew install ffmpeg`)
- Accounts at: [OpenAI](https://platform.openai.com), [ElevenLabs](https://elevenlabs.io), [Google Cloud](https://console.cloud.google.com)

---

## Setup

```bash
git clone https://github.com/Smpcode253/Autonomous--studio.git
cd Autonomous--studio
npm install
cp .env.example .env
```

Fill in `.env` with your API keys (see [Environment Variables](#environment-variables) below).

```bash
npm run build
npm start
```

### Test the pipeline immediately (no cron wait)

```bash
RUN_NOW=true npm start
```

### Test without spending money

```bash
DRY_RUN=true RUN_NOW=true npm start
```

Dry-run mode skips all paid API calls and uses fixture data. ffmpeg still runs locally so the full pipeline flow is exercised.

---

## Environment Variables

Copy `.env.example` to `.env` and fill in each value.

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Yes | Used for topic selection, script generation, and image prompts |
| `ELEVENLABS_API_KEY` | Yes | Used for voice synthesis |
| `ELEVENLABS_VOICE_ID` | No | ElevenLabs voice ID (default: Rachel) |
| `YOUTUBE_CLIENT_ID` | Yes | OAuth2 client ID from Google Cloud Console |
| `YOUTUBE_CLIENT_SECRET` | Yes | OAuth2 client secret |
| `YOUTUBE_REFRESH_TOKEN` | Yes | OAuth2 refresh token (see below) |
| `DATABASE_URL` | No | SQLite path (default: `./data/studio.db`) |
| `CRON_SCHEDULE` | No | Cron expression (default: `0 9 * * *` — 9am daily) |
| `OUTPUT_DIR` | No | Where generated files are saved (default: `./output`) |
| `NICHE` | No | Topic niche for GPT (default: `technology`) |
| `BACKGROUND_MUSIC_PATH` | No | Path to an MP3 to layer under voice audio |
| `DRY_RUN` | No | Set `true` to skip all paid API calls |

### Getting a YouTube refresh token

1. Go to [Google Cloud Console](https://console.cloud.google.com) → New Project
2. Enable **YouTube Data API v3**
3. Create OAuth 2.0 credentials → Desktop app type → download JSON
4. Run the one-time auth flow to get a refresh token:

```bash
npx ts-node scripts/get-youtube-token.ts
```

> This script is not included yet — use [Google's OAuth Playground](https://developers.google.com/oauthplayground) as an alternative: select YouTube Data API v3 scopes, exchange for tokens, copy the refresh token.

---

## Deploy to Railway (recommended)

Railway auto-detects Node.js and the `nixpacks.toml` in this repo installs ffmpeg automatically.

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
2. Select `Autonomous--studio`
3. In the Railway dashboard → **Variables**, add all required env vars from the table above
4. Railway will build and deploy automatically on every push to `main`

The app runs as a persistent worker process. The cron scheduler fires at `CRON_SCHEDULE` and produces one video per tick.

---

## Deploy to Fly.io

```bash
fly launch          # generates fly.toml
fly secrets set OPENAI_API_KEY=sk-... ELEVENLABS_API_KEY=... # etc.
fly deploy
fly scale count 1   # ensure one worker is always running
```

Use the `Dockerfile` below for ffmpeg support — add it to the repo root:

```dockerfile
FROM node:20-slim
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

---

## Architecture

```
src/index.ts
  └── scheduler/scheduler.ts       # node-cron trigger
        └── queue/jobQueue.ts      # serial job runner, persists state to SQLite
              ├── agents/topicAgent.ts     → services/trendService.ts     (OpenAI)
              ├── agents/scriptAgent.ts    → services/scriptService.ts    (OpenAI)
              ├── agents/voiceAgent.ts     → services/voiceService.ts     (ElevenLabs)
              ├── agents/visualAgent.ts    → services/visualService.ts    (OpenAI)
              │                           → services/imageService.ts      (DALL-E 3)
              ├── agents/mixAgent.ts       → services/audioMixService.ts  (ffmpeg)
              ├── agents/renderAgent.ts    → services/exportService.ts    (ffmpeg)
              ├── agents/thumbnailAgent.ts → services/imageService.ts     (DALL-E 3)
              └── agents/publishAgent.ts  → services/youtubeService.ts   (YouTube API)
```

Each agent is a thin orchestrator. Services own all external API calls. All pipeline state flows through a typed `Job` object persisted to SQLite — a crash mid-pipeline won't lose completed stages.

---

## Scripts

| Command | Description |
|---|---|
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled app (cron-driven) |
| `npm run dev` | Run via ts-node (no build step) |
| `npm run typecheck` | Type-check without emitting files |
| `RUN_NOW=true npm start` | Trigger one job immediately |
| `DRY_RUN=true npm start` | Run pipeline with fixture data, no API calls |
