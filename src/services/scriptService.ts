import { openaiClient } from "./openaiClient"
import { config } from "../config"

export const scriptService = {
  async generate(topic: string) {
    const res = await openaiClient.chat.completions.create({
      model: config.openai.chatModel,
      messages: [
        { role: "system", content: "Write a short script." },
        { role: "user", content: `Topic: ${topic}` },
      ],
    })
    return res.choices[0].message.content?.trim() ?? ""
  },
}