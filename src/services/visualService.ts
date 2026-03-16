import { openaiClient } from "./openaiClient"
import { config } from "../config"
import fs from "fs"
import path from "path"

export const visualService = {
  async basicBroll(script: string, id: number) {
    const res = await openaiClient.images.generate({
      model: config.openai.imageModel,
      prompt: `Background image for: ${script}`,
      size: config.openai.imageSize,
    })
    const url = res.data[0].url ?? ""
    const out = path.join(config.tmp, `frame_${id}.png`)
    const img = await fetch(url)
    const buf = Buffer.from(await img.arrayBuffer())
    fs.writeFileSync(out, buf)
    return out
  },
}