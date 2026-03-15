import path from 'path';
import { extractScenePrompts } from '../services/visualService';
import { generateImages } from '../services/imageService';
import { config } from '../config/config';
import type { Job } from '../types/types';

export async function runVisualAgent(job: Job): Promise<Job> {
  if (!job.script) throw new Error('visualAgent requires a script');
  console.log(`[${job.id}] visualAgent: extracting scene prompts...`);
  const prompts = await extractScenePrompts(job.script);
  console.log(`[${job.id}] visualAgent: generating ${prompts.length} images...`);
  const outputDir = path.join(config.outputDir, job.id, 'images');
  const imagesPaths = await generateImages(prompts, outputDir);
  console.log(`[${job.id}] visualAgent: ${imagesPaths.length} images saved`);
  return { ...job, imagesPaths };
}