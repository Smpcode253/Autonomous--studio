import path from 'path';
import { generateThumbnail } from '../services/imageService';
import { config } from '../config/config';
import type { Job } from '../types/types';

export async function runThumbnailAgent(job: Job): Promise<Job> {
  if (!job.topic) throw new Error('thumbnailAgent requires a topic');
  console.log(`[${job.id}] thumbnailAgent: generating thumbnail...`);
  const outputPath = path.join(config.outputDir, job.id, 'thumbnail.png');
  const thumbnailPath = await generateThumbnail(job.topic, outputPath);
  console.log(`[${job.id}] thumbnailAgent: thumbnail saved to ${thumbnailPath}`);
  return { ...job, thumbnailPath };
}