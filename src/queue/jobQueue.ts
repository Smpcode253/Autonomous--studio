import { db } from "../db/client"

const MAX_ATTEMPTS = 3
const STUCK_TIMEOUT_MINUTES = 5

export const jobQueue = {
  async add(type: string, payload: object) {
    const res = await db.query(
      `INSERT INTO jobs (type, payload) VALUES ($1, $2) RETURNING *`,
      [type, payload]
    )
    return res.rows[0]
  },

  async next() {
    // Use a CTE to atomically select, update, and detect stuck jobs in one query.
    // A job is eligible if it is 'pending', or if it has been 'processing' for
    // longer than the timeout (stuck job). For stuck jobs the attempts counter
    // is incremented in the same statement.
    const res = await db.query(
      `WITH selected AS (
         SELECT id, status FROM jobs
         WHERE status = 'pending'
            OR (
               status = 'processing'
               AND updated_at < NOW() - INTERVAL '1 minute' * $1
            )
         ORDER BY created_at ASC
         LIMIT 1
         FOR UPDATE SKIP LOCKED
       )
       UPDATE jobs
       SET status     = 'processing',
           updated_at = NOW(),
           attempts   = CASE
                          WHEN selected.status = 'processing' THEN jobs.attempts + 1
                          ELSE jobs.attempts
                        END
       FROM selected
       WHERE jobs.id = selected.id
       RETURNING jobs.*`,
      [STUCK_TIMEOUT_MINUTES]
    )
    return res.rows[0] ?? null
  },

  async complete(id: number) {
    await db.query(
      `UPDATE jobs SET status = 'done', updated_at = NOW() WHERE id = $1`,
      [id]
    )
  },

  async fail(id: number) {
    const res = await db.query(
      `UPDATE jobs
       SET attempts = attempts + 1, updated_at = NOW()
       WHERE id = $1
       RETURNING attempts`,
      [id]
    )
    const attempts: number = res.rows[0]?.attempts ?? MAX_ATTEMPTS

    if (attempts < MAX_ATTEMPTS) {
      // Retry: put back to pending
      await db.query(
        `UPDATE jobs SET status = 'pending', updated_at = NOW() WHERE id = $1`,
        [id]
      )
    } else {
      // Exhausted retries: permanently failed
      await db.query(
        `UPDATE jobs SET status = 'failed', updated_at = NOW() WHERE id = $1`,
        [id]
      )
    }
  },
}