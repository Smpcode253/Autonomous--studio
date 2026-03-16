export const migrations = [
  `
  CREATE TABLE IF NOT EXISTS jobs (
    id SERIAL PRIMARY KEY,
    type TEXT NOT NULL,
    payload JSONB,
    status TEXT DEFAULT 'pending',
    attempts INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS videos (
    id SERIAL PRIMARY KEY,
    topic TEXT,
    script TEXT,
    thumbnail_url TEXT,
    video_path TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS topic_weights (
    topic TEXT PRIMARY KEY,
    weight FLOAT DEFAULT 1.0
  );
  `,
]