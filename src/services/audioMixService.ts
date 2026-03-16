import ffmpeg from "fluent-ffmpeg"
import path from "path"
import { config } from "../config"

export const audioMixService = {
  async mix(voicePath: string, id: number): Promise<string> {
    const out = path.join(config.tmp, `mix_${id}.mp3`)
    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(voicePath)
        .audioCodec("libmp3lame")
        .save(out)
        .on("end", () => resolve(out))
        .on("error", reject)
    })
  },
}