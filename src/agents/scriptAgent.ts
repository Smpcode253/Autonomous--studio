import { generateScript } from '../services/scriptService';
import type { Job } from '../types/types';

export async function runScriptAgent(job: Job): Promise<Job> {
  if (!job.topic) throw new Error('scriptAgent requires a topic');
  console.log(`[${job.id}] scriptAgent: generating script for "${job.topic}"...`);
  const script = await generateScript(job.topic);
  console.log(`[${job.id}] scriptAgent: script generated (${script.length} chars)`);
  return { ...job, script };
}