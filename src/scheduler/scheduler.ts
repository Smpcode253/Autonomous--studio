import { jobQueue } from "../queue/jobQueue"
import { agents } from "../agents"

export const scheduler = {
  start() {
    setInterval(async () => {
      const job = await jobQueue.next()
      if (!job) return

      const handler = agents[job.type as keyof typeof agents]
      if (!handler) {
        console.error(`[Scheduler] Unknown job type: ${job.type}`)
        await jobQueue.fail(job.id)
        return
      }

      try {
        await handler(job)
        await jobQueue.complete(job.id)
      } catch (err) {
        console.error(`[Scheduler] Job ${job.id} (${job.type}) failed:`, err)
        await jobQueue.fail(job.id)
      }
    }, 2000)
  },
}