import { openaiClient } from "./openaiClient"
import { config } from "../config"

export const trendService = {
  async getTrendingTopic() {
    const res = await openaiClient.chat.completions.create({
      model: config.openai.chatModel,
      messages: [
        { role: "system", content: "Return one trending topic only." },
        { role: "user", content: "Give trending topic." },
      ],
    })
    return res.choices[0].message.content?.trim() ?? ""
  },
}