import path from 'path';
import { renderVideo } from '../services/exportService';
import { config } from '../config/config';
import type { Job } from '../types/types';

export async function runRenderAgent(job: Job): Promise<Job> {
  if (!job.imagesPaths || job.imagesPaths.length === 0) throw new Error('renderAgent requires imagesPaths');
  if (!job.mixedAudioPath) throw new Error('renderAgent requires mixedAudioPath');
  console.log(`[${job.id}] renderAgent: rendering video...`);
  const outputPath = path.join(config.outputDir, job.id, 'video.mp4');
  const videoPath = await renderVideo(job.imagesPaths, job.mixedAudioPath, outputPath);
  console.log(`[${job.id}] renderAgent: video saved to ${videoPath}`);
  return { ...job, videoPath };
}