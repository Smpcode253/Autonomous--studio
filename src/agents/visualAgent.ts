import { visualService } from "../services/visualService"
import { jobQueue } from "../queue/jobQueue"

export async function visualAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    const script = job.payload.script as string
    const imagePath = await visualService.basicBroll(script, job.id)
    await jobQueue.add("mix", { audioPath: job.payload.audioPath, imagePath })
  } catch (error) {
    console.error("[VisualAgent Error]", error)
    throw error
  }
}