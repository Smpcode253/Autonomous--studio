import { uploadVideo } from '../services/youtubeService';
import type { Job } from '../types/types';

export async function runPublishAgent(job: Job): Promise<Job> {
  if (!job.videoPath) throw new Error('publishAgent requires videoPath');
  if (!job.thumbnailPath) throw new Error('publishAgent requires thumbnailPath');
  if (!job.topic) throw new Error('publishAgent requires topic');
  if (!job.script) throw new Error('publishAgent requires script');

  console.log(`[${job.id}] publishAgent: uploading to YouTube...`);

  const description = `${job.script.slice(0, 400)}...\n\n#${job.topic.replace(/\s+/g, '')} #autonomous #AI`;

  const youtubeVideoId = await uploadVideo(
    job.videoPath,
    job.thumbnailPath,
    job.topic,
    description
  );

  console.log(`[${job.id}] publishAgent: published → https://youtube.com/watch?v=${youtubeVideoId}`);
  return { ...job, youtubeVideoId };
}