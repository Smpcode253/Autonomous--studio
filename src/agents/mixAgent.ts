import { audioMixService } from "../services/audioMixService"
import { jobQueue } from "../queue/jobQueue"

export async function mixAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    const mixedPath = await audioMixService.mix(job.payload.audioPath as string, job.id)
    await jobQueue.add("render", { mixedPath, imagePath: job.payload.imagePath })
  } catch (error) {
    console.error("[MixAgent Error]", error)
    throw error
  }
}