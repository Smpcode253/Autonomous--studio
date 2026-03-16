import { trendService } from "../services/trendService"
import { jobQueue } from "../queue/jobQueue"

export async function topicAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    const topic = await trendService.getTrendingTopic()
    await jobQueue.add("script", { topic })
  } catch (error) {
    console.error("[TopicAgent Error]", error)
    throw error
  }
}