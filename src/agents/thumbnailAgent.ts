import { imageService } from "../services/imageService"
import { jobQueue } from "../queue/jobQueue"

export async function thumbnailAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    const script = job.payload.script as string
    const url = await imageService.generateThumbnail(script)
    await jobQueue.add("voice", { script, thumbnail: url })
  } catch (error) {
    console.error("[ThumbnailAgent Error]", error)
    throw error
  }
}