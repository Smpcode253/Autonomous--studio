import fs from "fs"

export function clean(script: string): string {
  return script.replace(/\s+/g, " ").trim()
}

export function handleError(err: Error, ctx: string): void {
  console.error(`[ERROR] ${ctx}:`, err)
}

export const log = (...a: unknown[]): void => console.log("[LOG]", ...a)

export const write = (p: string, d: string | Buffer): void => fs.writeFileSync(p, d)

export async function retry<T>(fn: () => Promise<T>, n = 3): Promise<T> {
  let lastError: unknown
  for (let i = 0; i < n; i++) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
    }
  }
  throw lastError
}

export function requireFields(job: { payload: Record<string, unknown> }, fields: string[]): void {
  for (const f of fields) {
    if (!job.payload[f]) throw new Error(`Missing ${f}`)
  }
}