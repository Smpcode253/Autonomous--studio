import OpenAI from 'openai';
import { config } from '../config/config';
import { withRetry } from '../utilities/utilities';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

const DRY_RUN_TOPIC = 'Why Rust is replacing C++ in systems programming';

/**
 * Ask GPT-4o to suggest a single trending YouTube topic for the configured niche.
 * Returns a plain topic string, e.g. "Why Rust is replacing C++ in systems programming".
 */
export async function getTrendingTopic(): Promise<string> {
  if (config.dryRun) {
    console.log('[DRY_RUN] trendService: returning fixture topic');
    return DRY_RUN_TOPIC;
  }
  return withRetry(async () => {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content:
            'You are a YouTube content strategist. Respond with only the video topic — no explanation, no quotes, no punctuation at the end.',
        },
        {
          role: 'user',
          content: `Suggest one specific, trending YouTube video topic in the "${config.niche}" niche that would perform well today. Make it specific and compelling.`,
        },
      ],
      max_tokens: 60,
      temperature: 0.9,
    });

    const topic = response.choices[0]?.message?.content?.trim();
    if (!topic) throw new Error('OpenAI returned empty topic');
    return topic;
  });
}