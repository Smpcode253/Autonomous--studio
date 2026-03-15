# AGENTS-IMPROVEMENT-SPEC.md

## Goal

Get Autonomous Studio to a deployable, running state: the pipeline triggers on a schedule, produces a video, and publishes it to YouTube.

---

## Audit Summary

### What's Good
- File/folder structure is well-designed and maps cleanly to a pipeline architecture
- TypeScript strict mode is configured
- `.gitignore` covers `node_modules/`, `dist/`, and `*.log`
- Agent/service separation of concerns is sound in principle

### What's Missing
- **Every single file is a stub** — no logic exists anywhere
- `package.json` has no dependencies, no `build` script, no `start` script
- No TypeScript compiler or runtime (`ts-node`) installed
- No `.env.example` — required API keys are undocumented
- No database schema or migration logic
- No job queue implementation
- No scheduler implementation
- No tests
- No CI/CD pipeline
- No deployment configuration

### What's Wrong
- `src/index.ts` imports `scheduler` from a stub file — the project cannot compile
- `config.ts` is empty — `process.env` is not loaded anywhere
- `types.ts` is empty — no shared `Job` type exists, so agents cannot pass data between each other
- `package.json` `main` points to `index.js` but there is no build output directory configured in `tsconfig.json`

---

## Implementation Plan

Work through phases in order. Each phase must be complete and the project must compile before moving to the next.

---

### Phase 1 — Project Scaffolding (prerequisite for everything)

**Goal:** The project compiles and starts without crashing.

1. **`package.json`** — add dependencies and scripts:
   ```json
   {
     "scripts": {
       "build": "tsc",
       "start": "node dist/index.js",
       "dev": "ts-node src/index.ts"
     },
     "dependencies": {
       "dotenv": "^16",
       "node-cron": "^3",
       "openai": "^4",
       "googleapis": "^140",
       "fluent-ffmpeg": "^2",
       "axios": "^1",
       "better-sqlite3": "^9"
     },
     "devDependencies": {
       "typescript": "^5",
       "ts-node": "^10",
       "@types/node": "^20",
       "@types/node-cron": "^3",
       "@types/fluent-ffmpeg": "^2",
       "@types/better-sqlite3": "^7"
     }
   }
   ```

2. **`tsconfig.json`** — add `outDir` and `rootDir`:
   ```json
   {
     "compilerOptions": {
       "outDir": "dist",
       "rootDir": "src",
       "resolveJsonModule": true
     }
   }
   ```

3. **`.env.example`** — create with all required keys:
   ```
   OPENAI_API_KEY=
   ELEVENLABS_API_KEY=
   YOUTUBE_CLIENT_ID=
   YOUTUBE_CLIENT_SECRET=
   YOUTUBE_REFRESH_TOKEN=
   DATABASE_URL=./data/studio.db
   CRON_SCHEDULE=0 9 * * *
   OUTPUT_DIR=./output
   ```

4. **`.gitignore`** — add `.env`, `output/`, `data/`

---

### Phase 2 — Foundation Layer

**Goal:** Config, types, DB, and utilities are real and importable.

#### `src/config/config.ts`
Load and validate all env vars at startup. Export a typed `Config` object. Throw on missing required keys so failures are immediate and obvious.

```typescript
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  openaiApiKey: requireEnv('OPENAI_API_KEY'),
  elevenLabsApiKey: requireEnv('ELEVENLABS_API_KEY'),
  youtube: {
    clientId: requireEnv('YOUTUBE_CLIENT_ID'),
    clientSecret: requireEnv('YOUTUBE_CLIENT_SECRET'),
    refreshToken: requireEnv('YOUTUBE_REFRESH_TOKEN'),
  },
  databaseUrl: process.env.DATABASE_URL ?? './data/studio.db',
  cronSchedule: process.env.CRON_SCHEDULE ?? '0 9 * * *',
  outputDir: process.env.OUTPUT_DIR ?? './output',
};

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}
```

#### `src/types/types.ts`
Define the `Job` type that flows through the entire pipeline:

```typescript
export type JobStatus = 'pending' | 'running' | 'done' | 'failed';

export interface Job {
  id: string;
  status: JobStatus;
  topic?: string;
  script?: string;
  audioPath?: string;
  imagesPaths?: string[];
  mixedAudioPath?: string;
  videoPath?: string;
  thumbnailPath?: string;
  youtubeVideoId?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

#### `src/db/client.ts`
SQLite client using `better-sqlite3`. Expose `createJob`, `updateJob`, `getJob`, `listJobs`.

#### `src/migrations/migrations.ts`
Create the `jobs` table on first run. Called once at startup before the scheduler starts.

#### `src/utilities/utilities.ts`
- `ensureDir(path)` — create directory if it doesn't exist
- `generateId()` — UUID v4
- `sleep(ms)` — promise-based delay

---

### Phase 3 — Queue and Scheduler

**Goal:** The scheduler fires on cron, creates a job, and runs it through the pipeline.

#### `src/queue/jobQueue.ts`
- `enqueue(job: Job)` — add to in-memory queue
- `processNext()` — pop next job, run pipeline stages in sequence, update DB at each step
- Pipeline sequence: `topicAgent → scriptAgent → voiceAgent → visualAgent → mixAgent → renderAgent → thumbnailAgent → publishAgent`
- On any agent throw: mark job `failed`, log error, continue to next job

#### `src/scheduler/scheduler.ts`
- Use `node-cron` to fire on `config.cronSchedule`
- On each tick: create a new `Job` in DB, enqueue it
- Export `scheduler.start()` and `scheduler.stop()`

---

### Phase 4 — Services (External API Integrations)

Implement each service. Each service is a module that exports one or more async functions. No service imports another service.

#### `src/services/trendService.ts`
- `getTrendingTopic(): Promise<string>`
- Use OpenAI chat completion to suggest a trending YouTube topic in a given niche
- Niche should be configurable via env var `NICHE` (default: `"technology"`)

#### `src/services/scriptService.ts`
- `generateScript(topic: string): Promise<string>`
- Use OpenAI chat completion (GPT-4o) to write a 3–5 minute YouTube script
- Include hook, body, and call-to-action sections

#### `src/services/voiceService.ts`
- `synthesizeSpeech(script: string, outputPath: string): Promise<string>`
- Use ElevenLabs TTS API (POST `/v1/text-to-speech/{voice_id}`)
- Write MP3 to `outputPath`, return path

#### `src/services/imageService.ts`
- `generateImages(prompts: string[], outputDir: string): Promise<string[]>`
- Use OpenAI DALL-E 3 to generate one image per scene prompt
- Return array of saved image paths

#### `src/services/visualService.ts`
- `extractScenePrompts(script: string): Promise<string[]>`
- Use OpenAI to parse the script and return one image prompt per scene (5–8 scenes)

#### `src/services/audioMixService.ts`
- `mixAudio(voicePath: string, outputPath: string): Promise<string>`
- Use `fluent-ffmpeg` to normalize audio levels
- Optionally layer background music if `BACKGROUND_MUSIC_PATH` env var is set

#### `src/services/exportService.ts`
- `renderVideo(imagesPaths: string[], audioPath: string, outputPath: string): Promise<string>`
- Use `fluent-ffmpeg` to combine images (slideshow) with audio into an MP4
- Each image displays for `audioDuration / imageCount` seconds

#### `src/services/youtubeService.ts`
- `uploadVideo(videoPath: string, thumbnailPath: string, title: string, description: string): Promise<string>`
- Use `googleapis` YouTube Data API v3
- Authenticate with OAuth2 refresh token
- Upload video, set thumbnail, return video ID

---

### Phase 5 — Agents

Each agent is a thin wrapper: it calls its service(s), updates the `Job` object, and returns the updated job.

```typescript
// Pattern for every agent
export async function runTopicAgent(job: Job): Promise<Job> {
  const topic = await getTrendingTopic();
  return { ...job, topic };
}
```

Implement all 8 agents following this pattern.

---

### Phase 6 — Deployment

**Goal:** The app runs continuously on a server and publishes videos on schedule.

#### Option A — Railway (recommended for simplicity)
1. Add `Procfile`: `worker: npm start`
2. Set all env vars in Railway dashboard
3. Deploy from GitHub — Railway auto-detects Node.js

#### Option B — Fly.io
1. `fly launch` — generates `fly.toml`
2. Set secrets: `fly secrets set OPENAI_API_KEY=...`
3. Deploy: `fly deploy`
4. Scale to 1 worker: `fly scale count 1`

#### Option C — VPS (Ubuntu)
1. Install Node.js 20, ffmpeg
2. Clone repo, `npm install`, `npm run build`
3. Create `.env` with all keys
4. Use `pm2` to keep the process alive: `pm2 start dist/index.js --name autonomous-studio`
5. `pm2 save && pm2 startup`

#### Required system dependency
All deployment targets need `ffmpeg` installed:
- Railway: add `nixpacks.toml` with `[phases.setup] nixPkgs = ["ffmpeg"]`
- Fly.io: use a Dockerfile with `apt-get install -y ffmpeg`
- VPS: `apt-get install -y ffmpeg`

---

### Phase 7 — Observability and Hardening

After the pipeline runs end-to-end at least once:

1. **Logging** — replace `console.log` with a structured logger (`pino` or `winston`). Log job ID, stage, duration, and outcome at each step.
2. **Retry logic** — wrap external API calls with exponential backoff (3 retries max)
3. **Rate limiting** — add delay between image generation calls to avoid DALL-E rate limits
4. **Cost guardrail** — add a `DRY_RUN=true` env var that skips all paid API calls and uses fixture data
5. **Tests** — unit tests for each service using mocked API responses (Jest + `nock`)
6. **CI** — GitHub Actions workflow: `npm run build` + `npm test` on every push

---

## Priority Order for Immediate Action

1. Phase 1 (scaffolding) — unblocks everything
2. Phase 2 (foundation) — required for compile
3. Phase 3 (queue + scheduler) — required for pipeline to run
4. Phase 4 (services) — the actual work
5. Phase 5 (agents) — thin wrappers, fast to write
6. Phase 6 (deployment) — go live
7. Phase 7 (hardening) — after first successful run

---

## External Accounts Required Before Deployment

| Service | Purpose | URL |
|---|---|---|
| OpenAI | Script, topics, images | platform.openai.com |
| ElevenLabs | Voice synthesis | elevenlabs.io |
| Google Cloud | YouTube Data API v3 | console.cloud.google.com |
| YouTube channel | Publish target | youtube.com |
| Railway / Fly.io / VPS | Hosting | railway.app or fly.io |

YouTube OAuth setup requires:
1. Create a Google Cloud project
2. Enable YouTube Data API v3
3. Create OAuth 2.0 credentials (Desktop app type)
4. Run the OAuth flow once locally to get a refresh token
5. Store the refresh token as `YOUTUBE_REFRESH_TOKEN`
