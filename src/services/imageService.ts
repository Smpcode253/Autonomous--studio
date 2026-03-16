import { openaiClient } from "./openaiClient"
import { config } from "../config"

export const imageService = {
  async generateThumbnail(script: string) {
    const res = await openaiClient.images.generate({
      model: config.openai.imageModel,
      prompt: `Thumbnail for: ${script}`,
      size: config.openai.imageSize,
    })
    return res.data[0].url ?? ""
  },
}