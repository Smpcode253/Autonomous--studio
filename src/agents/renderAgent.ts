import { exportService } from "../services/exportService"
import { jobQueue } from "../queue/jobQueue"

export async function renderAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    const videoPath = await exportService.render(
      job.payload.imagePath as string,
      job.payload.mixedPath as string,
      job.id
    )
    await jobQueue.add("publish", { videoPath })
  } catch (error) {
    console.error("[RenderAgent Error]", error)
    throw error
  }
}