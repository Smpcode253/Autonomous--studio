# AGENTS.md — Autonomous Studio

## Project Purpose

Autonomous Studio is a TypeScript Node.js pipeline that autonomously produces and publishes YouTube videos. It discovers trending topics, generates a script, synthesizes voice audio, generates visuals, mixes audio, renders a final video, creates a thumbnail, and publishes to YouTube — all without human intervention.

## Architecture

```
src/index.ts
  └── scheduler/scheduler.ts          # Cron-driven pipeline trigger
        └── queue/jobQueue.ts         # Job queue (one job per video)
              ├── agents/topicAgent.ts      → services/trendService.ts
              ├── agents/scriptAgent.ts     → services/scriptService.ts
              ├── agents/voiceAgent.ts      → services/voiceService.ts
              ├── agents/visualAgent.ts     → services/visualService.ts
              ├── agents/mixAgent.ts        → services/audioMixService.ts
              ├── agents/renderAgent.ts     → services/exportService.ts
              ├── agents/thumbnailAgent.ts  → services/imageService.ts
              └── agents/publishAgent.ts   → services/youtubeService.ts

src/db/client.ts          # Database client (job state persistence)
src/migrations/           # DB schema migrations
src/config/config.ts      # Environment variable loading
src/types/types.ts        # Shared TypeScript types
src/utilities/utilities.ts
```

## Current State (as of audit)

**Every file is a stub.** All `.ts` files contain only a comment placeholder (`// content goes here`). No logic has been implemented. The project cannot build or run.

`package.json` has no dependencies, no `build` script, no `start` script, and no TypeScript compiler installed.

## What Needs to Exist Before This Runs

| Concern | Status |
|---|---|
| TypeScript compiler + ts-node | ❌ Missing from package.json |
| Build/start scripts | ❌ Missing from package.json |
| Config / env loading (dotenv) | ❌ Not implemented |
| Shared types | ❌ Not implemented |
| DB client (SQLite or Postgres) | ❌ Not implemented |
| Job queue | ❌ Not implemented |
| Scheduler (node-cron) | ❌ Not implemented |
| All 8 agents | ❌ All stubs |
| All 8 services | ❌ All stubs |
| External API keys (OpenAI, ElevenLabs, YouTube) | ❌ Not configured |
| .env.example | ❌ Missing |
| Tests | ❌ None |
| CI/CD | ❌ None |

## Conventions (to follow when implementing)

- Language: TypeScript, strict mode, CommonJS modules
- Each agent is a thin orchestrator — it calls one or more services and returns a typed result
- Services own all external API calls; agents never call APIs directly
- Config is loaded once in `config/config.ts` and imported everywhere — no `process.env` scattered through the codebase
- All inter-agent data flows through a typed `Job` object defined in `types/types.ts`
- Errors propagate as thrown exceptions; the job queue catches and marks jobs failed
- No `any` types

## Environment Variables Required

```
OPENAI_API_KEY=
ELEVENLABS_API_KEY=
YOUTUBE_CLIENT_ID=
YOUTUBE_CLIENT_SECRET=
YOUTUBE_REFRESH_TOKEN=
DATABASE_URL=
CRON_SCHEDULE=0 9 * * *
OUTPUT_DIR=./output
```

## Agent Responsibilities

| Agent | Input | Output |
|---|---|---|
| topicAgent | none | `topic: string` |
| scriptAgent | topic | `script: string` |
| voiceAgent | script | `audioPath: string` |
| visualAgent | script | `imagesPaths: string[]` |
| mixAgent | audioPath | `mixedAudioPath: string` |
| renderAgent | imagesPaths + mixedAudioPath | `videoPath: string` |
| thumbnailAgent | topic | `thumbnailPath: string` |
| publishAgent | videoPath + thumbnailPath + topic + script | `youtubeVideoId: string` |
