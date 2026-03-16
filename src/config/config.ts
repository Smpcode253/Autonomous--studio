export const config = {
  appName: "Autonomous Studio",

  youtube: {
    clientId: process.env.YT_CLIENT_ID ?? "",
  },

  limits: {
    maxScriptLength: 2000,
  },

  openai: {
    apiKey: process.env.OPENAI_API_KEY ?? "",
    chatModel: "gpt-4.1-mini",
    imageModel: "gpt-image-1",
    ttsModel: "gpt-4o-mini-tts",
    ttsVoice: "alloy",
    imageSize: "1280x720" as const,
  },

  tmp: "/tmp",
}