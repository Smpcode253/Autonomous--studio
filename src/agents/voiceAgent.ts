import path from 'path';
import { synthesizeSpeech } from '../services/voiceService';
import { config } from '../config/config';
import type { Job } from '../types/types';

export async function runVoiceAgent(job: Job): Promise<Job> {
  if (!job.script) throw new Error('voiceAgent requires a script');
  console.log(`[${job.id}] voiceAgent: synthesizing speech...`);
  const outputPath = path.join(config.outputDir, job.id, 'voice.mp3');
  const audioPath = await synthesizeSpeech(job.script, outputPath);
  console.log(`[${job.id}] voiceAgent: audio saved to ${audioPath}`);
  return { ...job, audioPath };
}