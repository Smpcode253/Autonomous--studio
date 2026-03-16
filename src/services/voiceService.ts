import { openaiClient } from "./openaiClient"
import { config } from "../config"
import fs from "fs"
import path from "path"

export const voiceService = {
  async tts(script: string, id: number) {
    const out = path.join(config.tmp, `voice_${id}.mp3`)
    const res = await openaiClient.audio.speech.create({
      model: config.openai.ttsModel,
      voice: config.openai.ttsVoice,
      input: script,
    })
    const buf = Buffer.from(await res.arrayBuffer())
    fs.writeFileSync(out, buf)
    return out
  },
}