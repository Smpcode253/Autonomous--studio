import { youtubeService } from "../services/youtubeService"

export async function publishAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    await youtubeService.upload(job.payload.videoPath as string)
  } catch (error) {
    console.error("[PublishAgent Error]", error)
    throw error
  }
}