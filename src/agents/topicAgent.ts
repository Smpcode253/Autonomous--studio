import { getTrendingTopic } from '../services/trendService';
import type { Job } from '../types/types';

export async function runTopicAgent(job: Job): Promise<Job> {
  console.log(`[${job.id}] topicAgent: selecting topic...`);
  const topic = await getTrendingTopic();
  console.log(`[${job.id}] topicAgent: topic = "${topic}"`);
  return { ...job, topic };
}