import Database from 'better-sqlite3';

export function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      id                TEXT PRIMARY KEY,
      status            TEXT NOT NULL DEFAULT 'pending',
      topic             TEXT,
      script            TEXT,
      audio_path        TEXT,
      images_paths      TEXT,
      mixed_audio_path  TEXT,
      video_path        TEXT,
      thumbnail_path    TEXT,
      youtube_video_id  TEXT,
      error             TEXT,
      created_at        TEXT NOT NULL,
      updated_at        TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
    CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs(created_at);
  `);
}