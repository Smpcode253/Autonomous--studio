import { voiceService } from "../services/voiceService"
import { jobQueue } from "../queue/jobQueue"

export async function voiceAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    const script = job.payload.script as string
    const audioPath = await voiceService.tts(script, job.id)
    await jobQueue.add("visual", { audioPath, script })
  } catch (error) {
    console.error("[VoiceAgent Error]", error)
    throw error
  }
}