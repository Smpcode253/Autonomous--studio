import Database from 'better-sqlite3';
import path from 'path';
import { config } from '../config/config';
import { runMigrations } from '../migrations/migrations';
import { ensureDir, formatDate, parseDate } from '../utilities/utilities';
import type { Job, JobRow, JobStatus } from '../types/types';

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    const dbPath = path.resolve(config.databaseUrl);
    ensureDir(path.dirname(dbPath));
    _db = new Database(dbPath);
    _db.pragma('journal_mode = WAL');
    runMigrations(_db);
  }
  return _db;
}

function rowToJob(row: JobRow): Job {
  return {
    id: row.id,
    status: row.status,
    topic: row.topic ?? undefined,
    script: row.script ?? undefined,
    audioPath: row.audio_path ?? undefined,
    imagesPaths: row.images_paths ? (JSON.parse(row.images_paths) as string[]) : undefined,
    mixedAudioPath: row.mixed_audio_path ?? undefined,
    videoPath: row.video_path ?? undefined,
    thumbnailPath: row.thumbnail_path ?? undefined,
    youtubeVideoId: row.youtube_video_id ?? undefined,
    error: row.error ?? undefined,
    createdAt: parseDate(row.created_at),
    updatedAt: parseDate(row.updated_at),
  };
}

export function createJob(job: Job): Job {
  const db = getDb();
  db.prepare(`
    INSERT INTO jobs (id, status, topic, script, audio_path, images_paths,
      mixed_audio_path, video_path, thumbnail_path, youtube_video_id,
      error, created_at, updated_at)
    VALUES (@id, @status, @topic, @script, @audio_path, @images_paths,
      @mixed_audio_path, @video_path, @thumbnail_path, @youtube_video_id,
      @error, @created_at, @updated_at)
  `).run({
    id: job.id,
    status: job.status,
    topic: job.topic ?? null,
    script: job.script ?? null,
    audio_path: job.audioPath ?? null,
    images_paths: job.imagesPaths ? JSON.stringify(job.imagesPaths) : null,
    mixed_audio_path: job.mixedAudioPath ?? null,
    video_path: job.videoPath ?? null,
    thumbnail_path: job.thumbnailPath ?? null,
    youtube_video_id: job.youtubeVideoId ?? null,
    error: job.error ?? null,
    created_at: formatDate(job.createdAt),
    updated_at: formatDate(job.updatedAt),
  });
  return job;
}

export function updateJob(job: Job): Job {
  const db = getDb();
  const now = new Date();
  db.prepare(`
    UPDATE jobs SET
      status = @status,
      topic = @topic,
      script = @script,
      audio_path = @audio_path,
      images_paths = @images_paths,
      mixed_audio_path = @mixed_audio_path,
      video_path = @video_path,
      thumbnail_path = @thumbnail_path,
      youtube_video_id = @youtube_video_id,
      error = @error,
      updated_at = @updated_at
    WHERE id = @id
  `).run({
    id: job.id,
    status: job.status,
    topic: job.topic ?? null,
    script: job.script ?? null,
    audio_path: job.audioPath ?? null,
    images_paths: job.imagesPaths ? JSON.stringify(job.imagesPaths) : null,
    mixed_audio_path: job.mixedAudioPath ?? null,
    video_path: job.videoPath ?? null,
    thumbnail_path: job.thumbnailPath ?? null,
    youtube_video_id: job.youtubeVideoId ?? null,
    error: job.error ?? null,
    updated_at: formatDate(now),
  });
  return { ...job, updatedAt: now };
}

export function getJob(id: string): Job | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as JobRow | undefined;
  return row ? rowToJob(row) : null;
}

export function listJobs(status?: JobStatus): Job[] {
  const db = getDb();
  const rows = status
    ? (db.prepare('SELECT * FROM jobs WHERE status = ? ORDER BY created_at DESC').all(status) as JobRow[])
    : (db.prepare('SELECT * FROM jobs ORDER BY created_at DESC').all() as JobRow[]);
  return rows.map(rowToJob);
}