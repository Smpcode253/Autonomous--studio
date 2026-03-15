import { createJob, updateJob } from '../db/client';
import { generateId } from '../utilities/utilities';
import { runTopicAgent } from '../agents/topicAgent';
import { runScriptAgent } from '../agents/scriptAgent';
import { runVoiceAgent } from '../agents/voiceAgent';
import { runVisualAgent } from '../agents/visualAgent';
import { runMixAgent } from '../agents/mixAgent';
import { runRenderAgent } from '../agents/renderAgent';
import { runThumbnailAgent } from '../agents/thumbnailAgent';
import { runPublishAgent } from '../agents/publishAgent';
import type { Job } from '../types/types';

// In-memory FIFO queue of job IDs waiting to be processed
const queue: string[] = [];
let processing = false;

/**
 * Create a new job record in the DB and add it to the in-memory queue.
 */
export function enqueue(): Job {
  const now = new Date();
  const job: Job = {
    id: generateId(),
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  createJob(job);
  queue.push(job.id);
  console.log(`[${job.id}] enqueued (queue length: ${queue.length})`);
  // Kick off processing if not already running
  void processQueue();
  return job;
}

async function processQueue(): Promise<void> {
  if (processing || queue.length === 0) return;
  processing = true;

  while (queue.length > 0) {
    const jobId = queue.shift()!;
    await runPipeline(jobId);
  }

  processing = false;
}

const PIPELINE_STAGES: Array<(job: Job) => Promise<Job>> = [
  runTopicAgent,
  runScriptAgent,
  runVoiceAgent,
  runVisualAgent,
  runMixAgent,
  runRenderAgent,
  runThumbnailAgent,
  runPublishAgent,
];

async function runPipeline(jobId: string): Promise<void> {
  let job: Job = {
    id: jobId,
    status: 'running',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  job = updateJob({ ...job, status: 'running' });
  console.log(`[${jobId}] pipeline started`);

  for (const stage of PIPELINE_STAGES) {
    try {
      job = await stage(job);
      // Persist progress after each stage so partial results survive a crash
      job = updateJob(job);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[${jobId}] pipeline failed at stage ${stage.name}: ${message}`);
      updateJob({ ...job, status: 'failed', error: message });
      return;
    }
  }

  updateJob({ ...job, status: 'done' });
  console.log(`[${jobId}] pipeline complete → https://youtube.com/watch?v=${job.youtubeVideoId}`);
}