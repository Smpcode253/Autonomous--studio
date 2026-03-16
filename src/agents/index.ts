import { topicAgent } from "./topicAgent"
import { scriptAgent } from "./scriptAgent"
import { thumbnailAgent } from "./thumbnailAgent"
import { voiceAgent } from "./voiceAgent"
import { visualAgent } from "./visualAgent"
import { mixAgent } from "./mixAgent"
import { renderAgent } from "./renderAgent"
import { publishAgent } from "./publishAgent"

export const agents = {
  topic: topicAgent,
  script: scriptAgent,
  thumbnail: thumbnailAgent,
  voice: voiceAgent,
  visual: visualAgent,
  mix: mixAgent,
  render: renderAgent,
  publish: publishAgent,
}
