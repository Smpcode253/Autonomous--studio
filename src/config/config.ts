import dotenv from 'dotenv';
dotenv.config();

const isDryRun = process.env.DRY_RUN === 'true';

function requireEnv(key: string): string {
  const val = process.env[key];
  // In dry-run mode, missing API keys are fine — services won't be called
  if (!val && !isDryRun) throw new Error(`Missing required environment variable: ${key}`);
  return val ?? '';
}

export const config = {
  dryRun: isDryRun,
  openaiApiKey: requireEnv('OPENAI_API_KEY'),
  elevenLabsApiKey: requireEnv('ELEVENLABS_API_KEY'),
  elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID ?? '21m00Tcm4TlvDq8ikWAM',
  youtube: {
    clientId: requireEnv('YOUTUBE_CLIENT_ID'),
    clientSecret: requireEnv('YOUTUBE_CLIENT_SECRET'),
    refreshToken: requireEnv('YOUTUBE_REFRESH_TOKEN'),
  },
  databaseUrl: process.env.DATABASE_URL ?? './data/studio.db',
  cronSchedule: process.env.CRON_SCHEDULE ?? '0 9 * * *',
  outputDir: process.env.OUTPUT_DIR ?? './output',
  niche: process.env.NICHE ?? 'technology',
  backgroundMusicPath: process.env.BACKGROUND_MUSIC_PATH ?? null,
} as const;

export type Config = typeof config;