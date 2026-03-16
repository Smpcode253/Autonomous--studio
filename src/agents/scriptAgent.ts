import { scriptService } from "../services/scriptService"
import { jobQueue } from "../queue/jobQueue"
import { config } from "../config"

export async function scriptAgent(job: { id: number; payload: Record<string, unknown> }) {
  try {
    const topic = job.payload.topic as string
    let script = await scriptService.generate(topic)

    if (script.length > config.limits.maxScriptLength) {
      script = script.slice(0, config.limits.maxScriptLength)
    }

    await jobQueue.add("thumbnail", { script })
  } catch (error) {
    console.error("[ScriptAgent Error]", error)
    throw error
  }
}