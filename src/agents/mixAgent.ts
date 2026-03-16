import path from 'path';
import { mixAudio } from '../services/audioMixService';
import { config } from '../config/config';
import type { Job } from '../types/types';

export async function runMixAgent(job: Job): Promise<Job> {
  if (!job.audioPath) throw new Error('mixAgent requires audioPath');
  console.log(`[${job.id}] mixAgent: mixing audio...`);
  const outputPath = path.join(config.outputDir, job.id, 'mixed.mp3');
  const mixedAudioPath = await mixAudio(job.audioPath, outputPath);
  console.log(`[${job.id}] mixAgent: mixed audio saved to ${mixedAudioPath}`);
  return { ...job, mixedAudioPath };
}