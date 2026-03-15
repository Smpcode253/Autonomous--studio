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

// Row shape as stored in SQLite (dates as ISO strings, arrays as JSON strings)
export interface JobRow {
  id: string;
  status: JobStatus;
  topic: string | null;
  script: string | null;
  audio_path: string | null;
  images_paths: string | null; // JSON array
  mixed_audio_path: string | null;
  video_path: string | null;
  thumbnail_path: string | null;
  youtube_video_id: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}