import ffmpeg from "fluent-ffmpeg"
import path from "path"
import { config } from "../config"

export const exportService = {
  async render(imagePath: string, audioPath: string, id: number): Promise<string> {
    const out = path.join(config.tmp, `video_${id}.mp4`)
    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(imagePath)
        .loop(10)
        .input(audioPath)
        .videoCodec("libx264")
        .audioCodec("aac")
        .outputOptions("-shortest")
        .save(out)
        .on("end", () => resolve(out))
        .on("error", reject)
    })
  },
}